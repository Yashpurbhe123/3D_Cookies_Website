'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createChocolateCurlGeometry, createCrumbGeometry, createSaltFlakeGeometry } from './geometry'
import { seededRandom } from './noise'

type FloatingParticlesProps = {
  chips?: number
  crumbs?: number
  spread?: [number, number, number]
  chipColor?: string
  crumbColor?: string
  animate?: boolean
  parallax?: number
  seed?: number
}

type Particle = {
  base: THREE.Vector3
  rot: THREE.Euler
  spin: number
  phase: number
  scale: number
  depth: number
}

function makeParticles(
  count: number,
  spread: [number, number, number],
  seed: number,
  minScale: number,
  maxScale: number,
) {
  const rand = seededRandom(seed)
  return Array.from({ length: count }, (): Particle => {
    const z = (rand() - 0.5) * spread[2]
    return {
      base: new THREE.Vector3((rand() - 0.5) * spread[0], (rand() - 0.5) * spread[1], z),
      rot: new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI),
      spin: 0.18 + rand() * 0.55,
      phase: rand() * Math.PI * 2,
      scale: minScale + rand() * (maxScale - minScale),
      depth: 0.5 + (z / spread[2] + 0.5),
    }
  })
}

function createBokehTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255, 226, 178, 0.9)')
  grad.addColorStop(0.4, 'rgba(198, 139, 82, 0.35)')
  grad.addColorStop(1, 'rgba(198, 139, 82, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function FloatingParticles({
  chips = 18,
  crumbs = 26,
  spread = [9, 6, 4],
  chipColor = '#2a1209',
  crumbColor = '#c68b52',
  animate = true,
  parallax = 0.35,
  seed = 11,
}: FloatingParticlesProps) {
  const curlGeometry = useMemo(() => createChocolateCurlGeometry(), [])
  const crumbGeometry = useMemo(() => createCrumbGeometry(seed), [seed])
  const saltGeometry = useMemo(() => createSaltFlakeGeometry(), [])
  const bokehTex = useMemo(() => createBokehTexture(), [])

  const chipMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: chipColor,
        roughness: 0.18,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        side: THREE.DoubleSide,
        envMapIntensity: 1.35,
      }),
    [chipColor],
  )
  const crumbMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: crumbColor, roughness: 0.92 }),
    [crumbColor],
  )
  const saltMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fffbf4',
        roughness: 0.16,
        clearcoat: 0.85,
        transparent: true,
        opacity: 0.9,
      }),
    [],
  )

  const chipData = useMemo(() => makeParticles(chips, spread, seed, 0.65, 1.35), [chips, spread, seed])
  const crumbData = useMemo(() => makeParticles(crumbs, spread, seed + 5, 0.5, 1.35), [crumbs, spread, seed])
  const saltData = useMemo(
    () => makeParticles(Math.max(4, Math.floor(chips * 0.45)), spread, seed + 13, 0.7, 1.4),
    [chips, spread, seed],
  )

  const dustGeometry = useMemo(() => {
    const rand = seededRandom(seed + 99)
    const count = 48
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * spread[0] * 1.15
      pos[i * 3 + 1] = (rand() - 0.5) * spread[1] * 1.15
      pos[i * 3 + 2] = (rand() - 0.5) * spread[2] * 1.4 - 0.8
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return geo
  }, [spread, seed])

  const dustMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: bokehTex,
        size: 0.14,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    [bokehTex],
  )

  const groupRef = useRef<THREE.Group>(null)
  const chipRef = useRef<THREE.InstancedMesh>(null)
  const crumbRef = useRef<THREE.InstancedMesh>(null)
  const saltRef = useRef<THREE.InstancedMesh>(null)
  const dustRef = useRef<THREE.Points>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const time = useRef(0)

  useEffect(() => {
    return () => {
      curlGeometry.dispose()
      crumbGeometry.dispose()
      saltGeometry.dispose()
      dustGeometry.dispose()
      bokehTex.dispose()
      chipMaterial.dispose()
      crumbMaterial.dispose()
      saltMaterial.dispose()
      dustMaterial.dispose()
    }
  }, [
    curlGeometry,
    crumbGeometry,
    saltGeometry,
    dustGeometry,
    bokehTex,
    chipMaterial,
    crumbMaterial,
    saltMaterial,
    dustMaterial,
  ])

  const writeInstances = (mesh: THREE.InstancedMesh | null, data: Particle[], t: number) => {
    if (!mesh) return
    data.forEach((p, i) => {
      dummy.position.set(
        p.base.x + Math.cos(t * p.spin * 0.4 + p.phase) * 0.08,
        p.base.y + Math.sin(t * p.spin + p.phase) * 0.24,
        p.base.z,
      )
      dummy.rotation.set(p.rot.x + t * p.spin * 0.55, p.rot.y + t * p.spin, p.rot.z)
      dummy.scale.setScalar(p.scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }

  useFrame((state, delta) => {
    if (animate) time.current += delta
    const t = time.current
    if (animate || t === 0) {
      writeInstances(chipRef.current, chipData, t)
      writeInstances(crumbRef.current, crumbData, t)
      writeInstances(saltRef.current, saltData, t)
      if (dustRef.current) {
        dustRef.current.rotation.y = Math.sin(t * 0.08) * 0.08
        dustRef.current.position.y = Math.sin(t * 0.35) * 0.12
      }
    }
    if (groupRef.current && animate) {
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        state.pointer.x * parallax,
        2.5,
        delta,
      )
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        state.pointer.y * parallax * 0.6,
        2.5,
        delta,
      )
    }
  })

  return (
    <group ref={groupRef}>
      <instancedMesh ref={chipRef} args={[curlGeometry, chipMaterial, chipData.length]} frustumCulled={false} />
      <instancedMesh ref={crumbRef} args={[crumbGeometry, crumbMaterial, crumbData.length]} frustumCulled={false} />
      <instancedMesh ref={saltRef} args={[saltGeometry, saltMaterial, saltData.length]} frustumCulled={false} />
      <points ref={dustRef} geometry={dustGeometry} material={dustMaterial} />
    </group>
  )
}
