'use client'

import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, Float, PresentationControls } from '@react-three/drei'
import * as THREE from 'three'
import SceneCanvas from './scene-canvas'
import { Cookie } from './cookie'
import { Brownie } from './brownie'
import { FloatingParticles } from './floating-particles'
import { StudioLights } from './studio-lights'
import type { Product } from '@/lib/products'
import { useIsMobile, useReducedMotion } from '@/lib/use-media'

function ProductTurntable({ children, animate }: { children: ReactNode; animate: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const intro = useRef(0)

  useFrame((state, delta) => {
    const g = ref.current
    if (!g) return
    intro.current = animate ? Math.min(1, intro.current + delta * 1.4) : 1
    const e = 1 - Math.pow(1 - intro.current, 3)
    const mx = animate ? state.pointer.x * 0.16 : 0
    const my = animate ? -state.pointer.y * 0.1 : 0
    g.scale.setScalar(0.84 + e * 0.16)
    g.rotation.y = THREE.MathUtils.damp(
      g.rotation.y,
      (1 - e) * -0.75 + mx + (animate ? Math.sin(state.clock.elapsedTime * 0.4) * 0.08 : 0),
      4,
      delta,
    )
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, my, 4, delta)
    g.position.y = (1 - e) * -0.18
  })

  return <group ref={ref}>{children}</group>
}

export default function ProductScene({
  product,
  className,
  open,
  onToggle,
}: {
  product: Product
  className?: string
  open?: boolean
  onToggle?: (open: boolean) => void
}) {
  const reduced = useReducedMotion()
  const isMobile = useIsMobile()
  const animate = !reduced

  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 1.55, isMobile ? 6.3 : 5.8], fov: 32 }}
      fallbackImage={product.image}
      fallbackAlt={product.name}
      label={`Interactive 3D ${product.name}. Drag to rotate, click to ${product.category === 'cookie' ? 'break' : 'split'} it.`}
    >
      <StudioLights intensity={1.08} />
      <PresentationControls
        global={false}
        cursor
        snap
        speed={1.4}
        rotation={[0.36, 0.42, 0]}
        polar={[-0.45, 0.52]}
        azimuth={[-Math.PI, Math.PI]}
      >
        <Float enabled={animate} speed={1.35} rotationIntensity={0.18} floatIntensity={0.22}>
          <ProductTurntable key={product.slug} animate={animate}>
            <group scale={isMobile ? 1.08 : 1.2}>
              {product.category === 'cookie' ? (
                <Cookie
                  key={product.slug}
                  look={product.look}
                  seed={product.slug.length * 0.37}
                  detail={isMobile ? 'low' : 'high'}
                  interactive
                  open={open}
                  onToggle={onToggle}
                />
              ) : (
                <Brownie
                  key={product.slug}
                  look={product.look}
                  detail={isMobile ? 'low' : 'high'}
                  interactive
                  open={open}
                  onToggle={onToggle}
                />
              )}
            </group>
          </ProductTurntable>
        </Float>
      </PresentationControls>
      <ContactShadows
        position={[0, -0.78, 0]}
        opacity={0.68}
        scale={6.5}
        blur={2.2}
        far={3}
        frames={1}
        resolution={256}
        color="#080301"
      />
      <FloatingParticles
        animate={animate}
        chips={isMobile ? 5 : 8}
        crumbs={isMobile ? 8 : 14}
        spread={[7, 4, 3]}
        chipColor={product.category === 'cookie' ? product.look.chips : '#240e06'}
        crumbColor={product.category === 'cookie' ? product.look.dough : product.look.crust}
        parallax={0.18}
        seed={product.slug.length}
      />
    </SceneCanvas>
  )
}
