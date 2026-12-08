'use client'

import { useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import SceneCanvas from './scene-canvas'
import { Cookie } from './cookie'
import { Brownie } from './brownie'
import { ChocolateRibbon } from './chocolate-ribbon'
import { FloatingParticles } from './floating-particles'
import { StudioLights } from './studio-lights'
import { brownies, cookies } from '@/lib/products'
import { useIsMobile, useMediaQuery, useReducedMotion } from '@/lib/use-media'

function MouseFollow({
  children,
  animate,
  offsetX = 0,
  offsetY = 0,
}: {
  children: ReactNode
  animate: boolean
  offsetX?: number
  offsetY?: number
}) {
  const ref = useRef<THREE.Group>(null)
  const intro = useRef(0)
  const { camera } = useThree()

  useFrame((state, delta) => {
    const g = ref.current
    if (!g) return
    intro.current = animate ? Math.min(1, intro.current + delta * 0.72) : 1
    const e = 1 - Math.pow(1 - intro.current, 4)

    g.scale.setScalar(0.65 + e * 0.35)
    g.position.x = THREE.MathUtils.damp(g.position.x, offsetX + (animate ? state.pointer.x * 0.12 : 0), 3.5, delta)
    g.position.y = THREE.MathUtils.damp(
      g.position.y,
      offsetY + (1 - e) * -0.9 + (animate ? state.pointer.y * 0.08 : 0),
      3.5,
      delta,
    )

    const idleSpin = animate ? Math.sin(state.clock.elapsedTime * 0.4) * 0.18 + state.clock.elapsedTime * 0.06 : 0
    const targetY = (animate ? state.pointer.x * 0.55 : 0) + (1 - e) * -2.0 + idleSpin
    const targetX = animate ? -state.pointer.y * 0.3 : 0
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3.2, delta)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.5 + targetX, 3.2, delta)

    if (animate) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, state.pointer.x * 0.18, 2.4, delta)
      camera.position.y = THREE.MathUtils.damp(camera.position.y, state.pointer.y * 0.12, 2.4, delta)
      camera.lookAt(0, 0, 0)
    }
  })

  return <group ref={ref}>{children}</group>
}

export default function HeroScene({
  kind = 'cookie',
  className,
  centered = false,
}: {
  kind?: 'cookie' | 'brownie'
  className?: string
  centered?: boolean
}) {
  const reduced = useReducedMotion()
  const isMobile = useIsMobile()
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)')
  const animate = !reduced

  // When rendered inside a dedicated right-hand stage column (centered=true) or on mobile, keep centered in its canvas
  const offsetX = centered || isMobile ? 0 : isTablet ? 1.15 : 1.55
  const offsetY = centered ? 0 : isMobile ? 0.55 : 0
  const scale = isMobile ? 0.92 : isTablet ? 1.08 : 1.24

  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 0, isMobile ? 7.2 : 6.7], fov: isMobile ? 38 : 34 }}
      globalPointer
      priority
      fallbackImage={kind === 'cookie' ? '/images/classic-chocolate-chip.png' : '/images/classic-fudge-brownie.png'}
      label={
        kind === 'cookie'
          ? 'A rotating 3D chocolate chip cookie wrapped in a ribbon of melted chocolate. Click to break it.'
          : 'A rotating 3D fudge brownie with glossy ganache. Click to split it.'
      }
    >
      <StudioLights />
      <MouseFollow animate={animate} offsetX={offsetX} offsetY={offsetY}>
        <Float enabled={animate} speed={1.5} rotationIntensity={0.28} floatIntensity={0.42}>
          <group scale={scale}>
            {kind === 'cookie' ? (
              <Cookie look={cookies[0].look} interactive detail={isMobile ? 'low' : 'high'} />
            ) : (
              <Brownie look={brownies[1].look} interactive detail={isMobile ? 'low' : 'high'} />
            )}
          </group>
        </Float>
        <ChocolateRibbon animate={animate} radius={isMobile ? 1.44 : isTablet ? 1.68 : 1.85} />
      </MouseFollow>
      {/* Keep particles localized around the 3D focal area so they never clutter headline typography */}
      <group position={[offsetX, offsetY, 0]}>
        <FloatingParticles
          animate={animate}
          chips={isMobile ? 8 : 14}
          crumbs={isMobile ? 10 : 18}
          spread={[isMobile ? 4.4 : 6.2, 5.2, 3.2]}
          parallax={0.22}
        />
      </group>
    </SceneCanvas>
  )
}
