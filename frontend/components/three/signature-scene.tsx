'use client'

import { useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import SceneCanvas from './scene-canvas'
import { Cookie } from './cookie'
import { Brownie } from './brownie'
import { ChocolateRibbon } from './chocolate-ribbon'
import { FloatingParticles } from './floating-particles'
import { StudioLights } from './studio-lights'
import { brownies, cookies } from '@/lib/products'
import { easeInOut, easeOut, segment } from './noise'
import { useIsMobile } from '@/lib/use-media'

const BROWNIE_Y = -9

function Choreography({ progress, isMobile }: { progress: MutableRefObject<number>; isMobile: boolean }) {
  const cookieRef = useRef<THREE.Group>(null)
  const brownieRef = useRef<THREE.Group>(null)
  const chipsRef = useRef<THREE.Group>(null)
  const lookAt = useRef(new THREE.Vector3())
  const smoothP = useRef(0)
  const px = useRef(0)
  const py = useRef(0)

  useFrame((state, delta) => {
    smoothP.current = THREE.MathUtils.damp(smoothP.current, progress.current, 6, delta)
    const p = smoothP.current
    const cam = state.camera as THREE.PerspectiveCamera

    px.current = THREE.MathUtils.damp(px.current, state.pointer.x, 3, delta)
    py.current = THREE.MathUtils.damp(py.current, state.pointer.y, 3, delta)

    const enter = easeOut(segment(p, 0, 0.16))
    const spin = easeInOut(segment(p, 0.12, 0.42))
    const dive = easeInOut(segment(p, 0.56, 0.74))
    const reveal = easeOut(segment(p, 0.66, 0.86))

    if (cookieRef.current) {
      const c = cookieRef.current
      c.position.set((1 - enter) * 5 - dive * 1.5, dive * 1.5, 0)
      c.rotation.set(
        0.35 + spin * 0.5 - py.current * 0.16,
        (1 - enter) * -3 + spin * Math.PI * 2 + px.current * 0.28,
        (1 - enter) * 0.6,
      )
      c.scale.setScalar(0.42 + enter * 0.85)
    }
    if (brownieRef.current) {
      const b = brownieRef.current
      b.position.set((1 - reveal) * -3, BROWNIE_Y + (1 - reveal) * -1.5, 0)
      b.rotation.set(
        0.45 + reveal * 0.1 - py.current * 0.16,
        -0.6 + reveal * 1.1 + segment(p, 0.86, 1) * 0.5 + px.current * 0.28,
        0,
      )
      b.scale.setScalar(0.5 + reveal * 0.62)
    }
    if (chipsRef.current) {
      chipsRef.current.position.x = THREE.MathUtils.damp(chipsRef.current.position.x, -p * 6 + 3, 4, delta)
      chipsRef.current.position.y = THREE.MathUtils.lerp(0, BROWNIE_Y, dive)
    }

    const camY = THREE.MathUtils.lerp(0.6, BROWNIE_Y + 0.65, dive) + py.current * 0.18
    const camZ = (isMobile ? 9 : 6.8) - Math.sin(dive * Math.PI) * 1.65 - segment(p, 0.85, 1) * 0.55
    cam.position.set(Math.sin(dive * Math.PI) * 2.5 + px.current * 0.28, camY, camZ)
    lookAt.current.set(0, THREE.MathUtils.lerp(0, BROWNIE_Y, dive), 0)
    cam.lookAt(lookAt.current)
  })

  return (
    <>
      <group ref={cookieRef}>
        <Cookie
          look={cookies[2].look}
          seed={3.1}
          detail={isMobile ? 'low' : 'high'}
          getBreak={() => segment(smoothP.current, 0.4, 0.56)}
        />
      </group>
      <group ref={brownieRef} position={[0, BROWNIE_Y, 0]}>
        <Brownie
          look={brownies[3].look}
          detail={isMobile ? 'low' : 'high'}
          getSplit={() => segment(smoothP.current, 0.84, 0.98)}
        />
        <ChocolateRibbon
          radius={1.9}
          height={1.4}
          getProgress={() => segment(smoothP.current, 0.72, 0.95)}
          drops={false}
        />
      </group>
      <group ref={chipsRef}>
        <FloatingParticles
          chips={isMobile ? 10 : 20}
          crumbs={isMobile ? 10 : 22}
          spread={[14, 6, 5]}
          parallax={0.22}
          seed={41}
        />
      </group>
    </>
  )
}

export default function SignatureScene({ progress, className }: { progress: MutableRefObject<number>; className?: string }) {
  const isMobile = useIsMobile()
  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 0.6, 7], fov: isMobile ? 38 : 34 }}
      globalPointer
      fallbackImage="/images/choco-chunk-cookie.png"
      label="A scroll-driven 3D story: a cookie rotates and breaks apart, then the camera glides down to a brownie that splits open."
    >
      <StudioLights intensity={1.12} />
      <Choreography progress={progress} isMobile={isMobile} />
    </SceneCanvas>
  )
}
