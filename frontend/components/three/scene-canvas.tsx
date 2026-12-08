'use client'

import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { useIsMobile } from '@/lib/use-media'

type SceneCanvasProps = {
  children: ReactNode
  className?: string
  camera?: { position: [number, number, number]; fov?: number }
  fallbackImage?: string
  fallbackAlt?: string
  /** Track the pointer across the whole page (for parallax) instead of only over the canvas. */
  globalPointer?: boolean
  /** Mount right after route paint (e.g. above-the-fold hero). Offscreen scenes mount lazily near viewport. */
  priority?: boolean
  label?: string
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export default function SceneCanvas({
  children,
  className,
  camera = { position: [0, 0, 6], fov: 35 },
  fallbackImage,
  fallbackAlt = '',
  globalPointer = false,
  priority = false,
  label,
}: SceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(priority)
  const [webgl, setWebgl] = useState(supportsWebGL)
  const isMobile = useIsMobile()
  const [dpr, setDpr] = useState(1.35)

  useEffect(() => {
    let raf1 = 0
    let raf2 = 0
    if (priority) {
      // Yield two animation frames so Next.js route transition and HUD paint finish instantaneously before WebGL init
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setMounted(true))
      })
    }

    const el = containerRef.current
    if (!el) {
      return () => {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true)
        setVisible(entry.isIntersecting)
      },
      { rootMargin: '250px' },
    )
    observer.observe(el)
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      observer.disconnect()
    }
  }, [priority])

  if (!webgl) {
    return (
      <div className={cn('relative', className)}>
        {fallbackImage && <Image src={fallbackImage} alt={fallbackAlt} fill sizes="50vw" className="object-contain" />}
      </div>
    )
  }

  return (
    <div ref={containerRef} className={cn('relative', className)} role={label ? 'img' : undefined} aria-label={label}>
      {mounted ? (
        <Canvas
          shadows="percentage"
          frameloop={visible ? 'always' : 'never'}
          dpr={[1, isMobile ? Math.min(dpr, 1.25) : Math.min(dpr, 1.5)]}
          camera={camera}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.14,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e: Event) => {
              e.preventDefault()
              setWebgl(false)
            })
          }}
          eventSource={globalPointer ? document.body : undefined}
          eventPrefix={globalPointer ? 'client' : 'offset'}
        >
          <PerformanceMonitor onIncline={() => setDpr(1.5)} onDecline={() => setDpr(1)} />
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      ) : (
        <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
          <div className="size-16 animate-pulse rounded-full bg-caramel/15" />
        </div>
      )}
    </div>
  )
}
