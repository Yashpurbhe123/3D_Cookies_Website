'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { BrownieLook } from '@/lib/products'
import {
  BROWNIE_D,
  BROWNIE_H,
  BROWNIE_W,
  createBrownieCrustGeometry,
  createBrownieHalfGeometry,
  createChocolateChunkGeometry,
  createChocolateCurlGeometry,
  createChocolateShardGeometry,
  createCrumbGeometry,
  createGanacheCapGeometry,
  createSaltFlakeGeometry,
  createWalnutHalfGeometry,
} from './geometry'
import { easeOut, seededRandom } from './noise'
import { getBrownieCrustMaps, getChocolateMaps, getInteriorCrumbMaps, getWalnutMaps } from './textures'

type BrownieProps = {
  look: BrownieLook
  detail?: 'high' | 'low'
  /** Returns 0–1 split amount, e.g. from scroll progress. */
  getSplit?: () => number
  /** Lets visitors click / tap to split the brownie. */
  interactive?: boolean
  /** Optional externally controlled split state synced with UI buttons. */
  open?: boolean
  onToggle?: (open: boolean) => void
}

export function Brownie({ look, detail = 'high', getSplit, interactive = false, open, onToggle }: BrownieProps) {
  const halfLeftGeo = useMemo(() => createBrownieHalfGeometry(-1, 5, detail), [detail])
  const halfRightGeo = useMemo(() => createBrownieHalfGeometry(1, 5, detail), [detail])
  const crustLeftGeo = useMemo(() => createBrownieCrustGeometry(-1, 3, detail), [detail])
  const crustRightGeo = useMemo(() => createBrownieCrustGeometry(1, 3, detail), [detail])
  const ganacheLeftGeo = useMemo(
    () => (look.topping === 'ganache' ? createGanacheCapGeometry(-1, 11) : null),
    [look.topping],
  )
  const ganacheRightGeo = useMemo(
    () => (look.topping === 'ganache' ? createGanacheCapGeometry(1, 11) : null),
    [look.topping],
  )

  const outerCrumbMaps = useMemo(() => getInteriorCrumbMaps(look.crumb, 4, 0.25), [look.crumb])
  const splitFudgeMaps = useMemo(() => getInteriorCrumbMaps(look.crumb, 8, 0.72), [look.crumb])
  const crustMaps = useMemo(
    () => getBrownieCrustMaps(look.crust, look.topping, 3),
    [look.crust, look.topping],
  )
  const chocMaps = useMemo(() => getChocolateMaps(), [])
  const walnutMaps = useMemo(() => getWalnutMaps(), [])

  const halfMaterials = useMemo(() => {
    const outer = new THREE.MeshStandardMaterial({
      map: outerCrumbMaps.map,
      normalMap: outerCrumbMaps.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: outerCrumbMaps.roughnessMap,
      roughness: 0.92,
      aoMap: outerCrumbMaps.aoMap,
      aoMapIntensity: 0.85,
      envMapIntensity: 0.85,
    })
    const split = new THREE.MeshStandardMaterial({
      map: splitFudgeMaps.map,
      normalMap: splitFudgeMaps.normalMap,
      normalScale: new THREE.Vector2(1.5, 1.5),
      roughnessMap: splitFudgeMaps.roughnessMap,
      roughness: 0.78,
      aoMap: splitFudgeMaps.aoMap,
      aoMapIntensity: 0.9,
      vertexColors: true,
      envMapIntensity: 1.05,
    })
    return [outer, split]
  }, [outerCrumbMaps, splitFudgeMaps])

  const crustMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: crustMaps.map,
        normalMap: crustMaps.normalMap,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: crustMaps.roughnessMap,
        roughness: 0.9,
        aoMap: crustMaps.aoMap,
        aoMapIntensity: 0.8,
        clearcoat: look.topping === 'swirl' ? 0.22 : 0.68,
        clearcoatRoughness: look.topping === 'molten' ? 0.45 : 0.22,
        envMapIntensity: 1.15,
      }),
    [crustMaps, look.topping],
  )

  const chocolate = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: look.topping === 'ganache' ? '#190804' : '#240e06',
        normalMap: chocMaps.normalMap,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughnessMap: chocMaps.roughnessMap,
        roughness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        ior: 1.54,
        envMapIntensity: 1.6,
      }),
    [look.topping, chocMaps],
  )

  const milkChocMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#5c311b',
        roughness: 0.22,
        clearcoat: 0.75,
        clearcoatRoughness: 0.14,
      }),
    [],
  )

  const whiteChocMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f2e0c2',
        roughness: 0.25,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
      }),
    [],
  )

  const shardMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2d150c',
        roughness: 0.24,
        clearcoat: 0.65,
        clearcoatRoughness: 0.2,
        side: THREE.DoubleSide,
      }),
    [],
  )

  const goldLeafMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f3c35a',
        metalness: 0.92,
        roughness: 0.22,
      }),
    [],
  )

  const walnutMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: walnutMaps.map,
        normalMap: walnutMaps.normalMap,
        normalScale: new THREE.Vector2(1.2, 1.2),
        roughnessMap: walnutMaps.roughnessMap,
        roughness: 0.85,
        envMapIntensity: 0.9,
      }),
    [walnutMaps],
  )

  const redCrumbMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8f1b1f',
        roughness: 0.92,
      }),
    [],
  )

  const saltMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fffcf7',
        roughness: 0.16,
        clearcoat: 0.9,
        transparent: true,
        opacity: 0.9,
      }),
    [],
  )

  const chunkGeo = useMemo(() => createChocolateChunkGeometry(7), [])
  const shardGeo = useMemo(() => createChocolateShardGeometry(3), [])
  const curlGeo = useMemo(() => createChocolateCurlGeometry(), [])
  const walnutGeo = useMemo(() => createWalnutHalfGeometry(4), [])
  const crumbGeo = useMemo(() => createCrumbGeometry(9), [])
  const saltGeo = useMemo(() => createSaltFlakeGeometry(), [])

  // Embedded chocolate / walnut chunks peeking out of the brownie outer cut walls and inner split seam
  const sideInclusions = useMemo(() => {
    const rand = seededRandom(42)
    const items: {
      side: -1 | 1
      pos: [number, number, number]
      rot: [number, number, number]
      scale: [number, number, number]
      kind: 'dark' | 'milk' | 'white' | 'walnut'
    }[] = []

    const count = look.topping === 'ganache' ? 18 : look.topping === 'walnut' ? 14 : 10
    for (let i = 0; i < count; i++) {
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1
      const faceChoice = i % 4
      let xPos: number
      let zPos: number
      if (faceChoice === 0 || faceChoice === 1) {
        // Front / back ±Z outer walls
        xPos = (rand() - 0.5) * (BROWNIE_W * 0.34)
        zPos = (faceChoice === 0 ? 1 : -1) * (BROWNIE_D / 2 - 0.025)
      } else if (faceChoice === 2) {
        // Outer ±X wall
        xPos = (side * BROWNIE_W) / 4
        zPos = (rand() - 0.5) * (BROWNIE_D * 0.78)
      } else {
        // Inner torn split face (revealed when split open!)
        xPos = (-side * BROWNIE_W) / 4 + side * 0.025
        zPos = (rand() - 0.5) * (BROWNIE_D * 0.72)
      }

      const kind: 'dark' | 'milk' | 'white' | 'walnut' =
        look.topping === 'walnut'
          ? i % 3 === 0
            ? 'dark'
            : 'walnut'
          : look.topping === 'ganache'
            ? i % 3 === 0
              ? 'white'
              : i % 3 === 1
                ? 'milk'
                : 'dark'
            : 'dark'

      items.push({
        side,
        pos: [xPos, (rand() - 0.5) * (BROWNIE_H * 0.52), zPos],
        rot: [rand() * Math.PI, rand() * Math.PI, rand() * Math.PI],
        scale: [0.65 + rand() * 0.45, 0.55 + rand() * 0.4, 0.65 + rand() * 0.45],
        kind,
      })
    }
    return items
  }, [look.topping])

  const walnuts = useMemo(() => {
    if (look.topping !== 'walnut') return []
    const rand = seededRandom(21)
    return Array.from({ length: 7 }, (_, i) => {
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1
      const localX = (rand() - 0.5) * (BROWNIE_W * 0.28) + (side === -1 ? -0.1 : 0.1)
      return {
        side,
        x: localX,
        z: -0.62 + (i / 6) * 1.24 + (rand() - 0.5) * 0.14,
        r: rand() * Math.PI,
        s: 0.85 + rand() * 0.35,
      }
    })
  }, [look.topping])

  const shards = useMemo(() => {
    if (look.topping !== 'ganache') return []
    const rand = seededRandom(63)
    return Array.from({ length: 6 }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      pos: [(i % 2 === 0 ? -0.14 : 0.14) + (rand() - 0.5) * 0.12, BROWNIE_H / 2 + 0.1 + rand() * 0.06, (rand() - 0.5) * 0.55] as [number, number, number],
      rot: [0.55 + (rand() - 0.5) * 0.5, rand() * Math.PI, (rand() - 0.5) * 0.7] as [number, number, number],
      scale: 0.7 + rand() * 0.5,
      isCurl: i >= 3,
    }))
  }, [look.topping])

  const goldFlecks = useMemo(() => {
    if (look.topping !== 'ganache') return []
    const rand = seededRandom(88)
    return Array.from({ length: 8 }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      pos: [(rand() - 0.5) * 0.38, BROWNIE_H / 2 + 0.062, (rand() - 0.5) * 0.8] as [number, number, number],
      rot: [rand() * 0.5, rand() * Math.PI, rand() * 0.5] as [number, number, number],
      scale: 0.3 + rand() * 0.35,
    }))
  }, [look.topping])

  const redCrumbs = useMemo(() => {
    if (look.topping !== 'swirl') return []
    const rand = seededRandom(15)
    return Array.from({ length: 14 }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      pos: [(rand() - 0.5) * 0.5, BROWNIE_H / 2 + 0.02, (rand() - 0.5) * 1.1] as [number, number, number],
      rot: [rand() * Math.PI, rand() * Math.PI, rand() * Math.PI] as [number, number, number],
      scale: 0.5 + rand() * 0.85,
    }))
  }, [look.topping])

  const crackleSalt = useMemo(() => {
    if (look.topping !== 'crackle') return []
    const rand = seededRandom(33)
    return Array.from({ length: 14 }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      pos: [(rand() - 0.5) * 0.55, BROWNIE_H / 2 + 0.015, (rand() - 0.5) * 1.3] as [number, number, number],
      rot: [rand() * 0.6, rand() * Math.PI, rand() * 0.6] as [number, number, number],
      scale: 0.8 + rand() * 0.7,
    }))
  }, [look.topping])

  const strands = useMemo(() => {
    const rand = seededRandom(9)
    const count = look.topping === 'molten' ? 11 : 6
    return Array.from({ length: count }, () => ({
      y: (rand() - 0.35) * BROWNIE_H * 0.65,
      z: (rand() - 0.5) * (BROWNIE_D - 0.45),
      r: 0.012 + rand() * (look.topping === 'molten' ? 0.032 : 0.016),
    }))
  }, [look.topping])

  const rootRef = useRef<THREE.Group>(null)
  const leftRef = useRef<THREE.Group>(null)
  const rightRef = useRef<THREE.Group>(null)
  const moltenCoreRef = useRef<THREE.Mesh>(null)
  const strandRefs = useRef<(THREE.Mesh | null)[]>([])
  const split = useRef(Boolean(open))
  const hovered = useRef(false)
  const internal = useRef(0)
  const hoverAmt = useRef(0)

  useEffect(() => {
    if (open !== undefined) split.current = open
  }, [open])

  useEffect(() => {
    return () => {
      halfLeftGeo.dispose()
      halfRightGeo.dispose()
      crustLeftGeo.dispose()
      crustRightGeo.dispose()
      ganacheLeftGeo?.dispose()
      ganacheRightGeo?.dispose()
      chunkGeo.dispose()
      shardGeo.dispose()
      curlGeo.dispose()
      walnutGeo.dispose()
      crumbGeo.dispose()
      saltGeo.dispose()
      halfMaterials.forEach((m) => m.dispose())
      crustMaterial.dispose()
      chocolate.dispose()
      milkChocMaterial.dispose()
      whiteChocMaterial.dispose()
      shardMaterial.dispose()
      goldLeafMaterial.dispose()
      walnutMaterial.dispose()
      redCrumbMaterial.dispose()
      saltMaterial.dispose()
    }
  }, [
    halfLeftGeo,
    halfRightGeo,
    crustLeftGeo,
    crustRightGeo,
    ganacheLeftGeo,
    ganacheRightGeo,
    chunkGeo,
    shardGeo,
    curlGeo,
    walnutGeo,
    crumbGeo,
    saltGeo,
    halfMaterials,
    crustMaterial,
    chocolate,
    milkChocMaterial,
    whiteChocMaterial,
    shardMaterial,
    goldLeafMaterial,
    walnutMaterial,
    redCrumbMaterial,
    saltMaterial,
  ])

  useFrame((state, delta) => {
    let s: number
    if (getSplit) {
      s = getSplit()
    } else {
      internal.current = THREE.MathUtils.damp(internal.current, split.current ? 1 : 0, 4.0, delta)
      s = internal.current
    }
    const e = easeOut(Math.min(1, Math.max(0, s)))
    const gap = e * 0.58
    const t = state.clock.elapsedTime

    if (interactive && rootRef.current) {
      hoverAmt.current = THREE.MathUtils.damp(hoverAmt.current, hovered.current ? 1 : 0, 6.5, delta)
      rootRef.current.scale.setScalar(1 + hoverAmt.current * 0.04)
      rootRef.current.position.y = hoverAmt.current * 0.06
    }

    if (leftRef.current && rightRef.current) {
      const bobL = Math.sin(t * 1.35) * 0.02 * e
      const bobR = Math.sin(t * 1.35 + Math.PI * 0.85) * 0.02 * e
      leftRef.current.position.set(-BROWNIE_W / 4 - gap / 2, bobL, 0)
      rightRef.current.position.set(BROWNIE_W / 4 + gap / 2, bobR, 0)
      leftRef.current.rotation.z = e * 0.115
      rightRef.current.rotation.z = -e * 0.115
    }

    if (moltenCoreRef.current) {
      const showCore = look.topping === 'molten' && e > 0.04
      moltenCoreRef.current.visible = showCore
      if (showCore) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.04
        moltenCoreRef.current.scale.set(0.35 + e * 0.65, (0.4 + e * 0.6) * pulse, 0.85)
        moltenCoreRef.current.position.y = -0.06 - e * 0.08
      }
    }

    strandRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const visible = e > 0.03 && e < 0.96
      const thin = Math.max(0.18, 1 - e * 0.78)
      mesh.visible = visible
      mesh.scale.set(thin, Math.max(0.001, gap + 0.04), thin)
      mesh.position.y = strands[i].y - e * e * 0.12
    })
  })

  const renderHalf = (side: -1 | 1) => (
    <group ref={side === -1 ? leftRef : rightRef} position={[(side * BROWNIE_W) / 4, 0, 0]}>
      <mesh
        geometry={side === -1 ? halfLeftGeo : halfRightGeo}
        material={halfMaterials}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={side === -1 ? crustLeftGeo : crustRightGeo}
        material={crustMaterial}
        position={[0, BROWNIE_H / 2 + 0.008, 0]}
        castShadow
        receiveShadow
      />
      {look.topping === 'ganache' && ganacheLeftGeo && ganacheRightGeo && (
        <mesh
          geometry={side === -1 ? ganacheLeftGeo : ganacheRightGeo}
          material={chocolate}
          position={[0, BROWNIE_H / 2 + 0.012, 0]}
          castShadow
          receiveShadow
        />
      )}

      {sideInclusions
        .filter((inc) => inc.side === side)
        .map((inc, j) => (
          <mesh
            key={`inc-${j}`}
            geometry={inc.kind === 'walnut' ? walnutGeo : chunkGeo}
            material={
              inc.kind === 'walnut'
                ? walnutMaterial
                : inc.kind === 'white'
                  ? whiteChocMaterial
                  : inc.kind === 'milk'
                    ? milkChocMaterial
                    : chocolate
            }
            position={inc.pos}
            rotation={inc.rot}
            scale={inc.scale}
            receiveShadow
          />
        ))}

      {walnuts
        .filter((w) => w.side === side)
        .map((w, j) => (
          <mesh
            key={`wal-${j}`}
            geometry={walnutGeo}
            material={walnutMaterial}
            position={[w.x, BROWNIE_H / 2 + 0.04, w.z]}
            rotation={[0.15, w.r, 0.08]}
            scale={w.s}
            castShadow
            receiveShadow
          />
        ))}

      {shards
        .filter((s) => s.side === side)
        .map((s, j) => (
          <mesh
            key={`sh-${j}`}
            geometry={s.isCurl ? curlGeo : shardGeo}
            material={shardMaterial}
            position={s.pos}
            rotation={s.rot}
            scale={s.scale}
            castShadow
            receiveShadow
          />
        ))}

      {goldFlecks
        .filter((g) => g.side === side)
        .map((g, j) => (
          <mesh
            key={`gold-${j}`}
            geometry={crumbGeo}
            material={goldLeafMaterial}
            position={g.pos}
            rotation={g.rot}
            scale={[g.scale, g.scale * 0.25, g.scale]}
          />
        ))}

      {redCrumbs
        .filter((c) => c.side === side)
        .map((c, j) => (
          <mesh
            key={`rc-${j}`}
            geometry={crumbGeo}
            material={redCrumbMaterial}
            position={c.pos}
            rotation={c.rot}
            scale={c.scale}
            castShadow
          />
        ))}

      {crackleSalt
        .filter((s) => s.side === side)
        .map((s, j) => (
          <mesh
            key={`cs-${j}`}
            geometry={saltGeo}
            material={saltMaterial}
            position={s.pos}
            rotation={s.rot}
            scale={s.scale}
          />
        ))}
    </group>
  )

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive || e.delta > 5) return
    e.stopPropagation()
    split.current = !split.current
    onToggle?.(split.current)
  }

  return (
    <group
      ref={rootRef}
      onClick={interactive ? handleClick : undefined}
      onPointerOver={
        interactive
          ? () => {
              hovered.current = true
              document.body.dataset.cursor = 'hover'
            }
          : undefined
      }
      onPointerOut={
        interactive
          ? () => {
              hovered.current = false
              delete document.body.dataset.cursor
            }
          : undefined
      }
    >
      {renderHalf(-1)}
      {renderHalf(1)}

      {/* Glossy oozing molten core visible when Belgian Chocolate brownie splits open */}
      <mesh ref={moltenCoreRef} material={chocolate} visible={false} castShadow>
        <sphereGeometry args={[0.28, 20, 16]} />
      </mesh>

      {strands.map((strand, i) => (
        <mesh
          key={`str-${i}`}
          ref={(el) => {
            strandRefs.current[i] = el
          }}
          position={[0, strand.y, strand.z]}
          rotation={[0, 0, Math.PI / 2]}
          material={chocolate}
          visible={false}
        >
          <cylinderGeometry args={[strand.r * 0.7, strand.r, 1, 8]} />
        </mesh>
      ))}
    </group>
  )
}
