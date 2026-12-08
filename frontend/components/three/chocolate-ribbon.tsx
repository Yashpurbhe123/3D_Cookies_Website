'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createTaperedRibbonGeometry, createTeardropGeometry } from './geometry'
import { getChocolateMaps } from './textures'

const TUBULAR = 160
const RADIAL = 10

type ChocolateRibbonProps = {
  radius?: number
  height?: number
  thickness?: number
  /** Returns 0–1 for how much of the ribbon has flowed in. Defaults to a timed pour. */
  getProgress?: () => number
  animate?: boolean
  drops?: boolean
}

export function ChocolateRibbon({
  radius = 1.75,
  height = 1.8,
  thickness = 0.055,
  getProgress,
  animate = true,
  drops = true,
}: ChocolateRibbonProps) {
  const curve = useMemo(() => {
    const pts = Array.from({ length: 80 }, (_, i) => {
      const t = i / 79
      const a = t * Math.PI * 3.3
      const r = radius + Math.sin(t * 7) * 0.18
      return new THREE.Vector3(Math.cos(a) * r, -height / 2 + t * height + Math.sin(t * 9) * 0.22, Math.sin(a) * r)
    })
    return new THREE.CatmullRomCurve3(pts)
  }, [radius, height])

  const geometry = useMemo(
    () => createTaperedRibbonGeometry(curve, TUBULAR, RADIAL, thickness),
    [curve, thickness],
  )
  const chocMaps = useMemo(() => getChocolateMaps(), [])

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#220b04',
        normalMap: chocMaps.normalMap,
        normalScale: new THREE.Vector2(0.14, 0.14),
        roughnessMap: chocMaps.roughnessMap,
        roughness: 0.09,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        ior: 1.54,
        envMapIntensity: 1.65,
      }),
    [chocMaps],
  )
  const dropGeometry = useMemo(() => createTeardropGeometry(), [])

  const dropData = useMemo(
    () =>
      drops
        ? Array.from({ length: 5 }, (_, i) => ({
            origin: curve.getPointAt(0.14 + i * 0.17),
            speed: 0.5 + i * 0.11,
            offset: i * 0.37,
          }))
        : [],
    [curve, drops],
  )

  const groupRef = useRef<THREE.Group>(null)
  const dropRefs = useRef<(THREE.Mesh | null)[]>([])
  const pour = useRef(0)
  const smoothPour = useRef(0)
  const total = geometry.index ? geometry.index.count : 0

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
      dropGeometry.dispose()
    }
  }, [geometry, material, dropGeometry])

  useFrame((state, delta) => {
    let targetP: number
    if (getProgress) {
      targetP = getProgress()
    } else {
      pour.current = animate ? Math.min(1, pour.current + delta * 0.45) : 1
      targetP = pour.current
    }
    smoothPour.current = THREE.MathUtils.damp(smoothPour.current, targetP, 7, delta)
    const p = smoothPour.current
    const ring = RADIAL * 6
    geometry.setDrawRange(0, Math.floor((p * total) / ring) * ring)
    const t = state.clock.elapsedTime
    if (groupRef.current && animate) {
      groupRef.current.rotation.y += delta * 0.14
      groupRef.current.position.y = Math.sin(t * 0.85) * 0.045
    }
    dropRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const d = dropData[i]
      const cycle = ((t * d.speed + d.offset) % 1.6) / 1.6
      mesh.visible = animate && p > 0.95
      mesh.position.set(d.origin.x, d.origin.y - cycle * 2.2, d.origin.z)
      const stretch = 1 + cycle * 0.9
      mesh.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch))
    })
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
      {dropData.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            dropRefs.current[i] = el
          }}
          geometry={dropGeometry}
          material={material}
          visible={false}
          castShadow
        />
      ))}
    </group>
  )
}
