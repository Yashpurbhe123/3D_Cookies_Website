'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { CookieLook } from '@/lib/products'
import {
  COOKIE_SEAMS,
  cookieSeamAngle,
  createCaramelDrizzleGeometries,
  createChipGeometry,
  createChocolateChunkGeometry,
  createChocolatePoolGeometry,
  createCookieChunkGeometries,
  createCrumbGeometry,
  createSaltFlakeGeometry,
  pieceForCookiePoint,
  shapeCookieVertex,
} from './geometry'
import { easeOut, seededRandom } from './noise'
import { getChocolateMaps, getCookieMaps, getInteriorCrumbMaps } from './textures'

type CookieProps = {
  look: CookieLook
  seed?: number
  detail?: 'high' | 'low'
  /** Returns a 0–1 break amount, e.g. from scroll progress. */
  getBreak?: () => number
  /** Lets visitors click / tap to break and rejoin the cookie. */
  interactive?: boolean
  /** Optional externally controlled open/broken state synced with UI buttons. */
  open?: boolean
  onToggle?: (open: boolean) => void
}

type ToppingItem = {
  piece: number
  kind: 'chunk' | 'chip' | 'salt'
  variant: number
  position: THREE.Vector3
  rotation: THREE.Euler
  scale: THREE.Vector3
}

type PoolItem = {
  piece: number
  geometry: THREE.BufferGeometry
}

export function Cookie({ look, seed = 2.4, detail = 'high', getBreak, interactive = false, open, onToggle }: CookieProps) {
  const isRedVelvet = look.dough.toLowerCase() === '#8e1f22'
  const isCaramel = look.chips.toLowerCase() === '#b8692a'
  const isWhiteChoc = look.chips.toLowerCase() === '#f3e4cc'

  const chunks = useMemo(
    () => createCookieChunkGeometries(seed, look.dough, look.edge, detail),
    [seed, look.dough, look.edge, detail],
  )

  const outerMaps = useMemo(
    () => getCookieMaps(look.dough, look.edge, seed, isRedVelvet),
    [look.dough, look.edge, seed, isRedVelvet],
  )
  const interiorMaps = useMemo(
    () => getInteriorCrumbMaps(look.dough, seed + 3.1, 0.2),
    [look.dough, seed],
  )
  const chocMaps = useMemo(() => getChocolateMaps(), [])

  const chunkMaterials = useMemo(() => {
    const outer = new THREE.MeshStandardMaterial({
      map: outerMaps.map,
      normalMap: outerMaps.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: outerMaps.roughnessMap,
      roughness: 0.96,
      aoMap: outerMaps.aoMap,
      aoMapIntensity: 0.78,
      vertexColors: true,
      envMapIntensity: 0.85,
    })
    const interior = new THREE.MeshStandardMaterial({
      map: interiorMaps.map,
      normalMap: interiorMaps.normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: interiorMaps.roughnessMap,
      roughness: 0.92,
      aoMap: interiorMaps.aoMap,
      aoMapIntensity: 0.82,
      vertexColors: true,
      envMapIntensity: 0.75,
    })
    return [outer, interior]
  }, [outerMaps, interiorMaps])

  const chocolateMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: isCaramel ? '#261008' : look.chips,
        normalMap: chocMaps.normalMap,
        normalScale: new THREE.Vector2(0.16, 0.16),
        roughnessMap: chocMaps.roughnessMap,
        roughness: isWhiteChoc ? 0.2 : 0.1,
        clearcoat: isWhiteChoc ? 0.78 : 1.0,
        clearcoatRoughness: isWhiteChoc ? 0.14 : 0.04,
        ior: 1.54,
        sheen: isWhiteChoc ? 0.35 : 0.0,
        sheenColor: new THREE.Color('#fff5e4'),
        envMapIntensity: 1.65,
      }),
    [look.chips, isCaramel, isWhiteChoc, chocMaps],
  )

  const caramelMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#b8621c',
        normalMap: chocMaps.normalMap,
        normalScale: new THREE.Vector2(0.1, 0.1),
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        ior: 1.52,
        transparent: true,
        opacity: 1,
        envMapIntensity: 1.6,
      }),
    [chocMaps],
  )

  const toffeeMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#c97a2e',
        roughness: 0.28,
        clearcoat: 0.65,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.2,
      }),
    [],
  )

  const saltMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fffcf7',
        roughness: 0.16,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.9,
        envMapIntensity: 1.5,
      }),
    [],
  )

  const crumbMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: outerMaps.map,
        normalMap: outerMaps.normalMap,
        roughness: 0.94,
        color: new THREE.Color(look.dough).lerp(new THREE.Color('#ffffff'), 0.2),
      }),
    [outerMaps, look.dough],
  )

  const chipGeometry = useMemo(() => createChipGeometry(), [])
  const chunkVariantGeos = useMemo(
    () => [createChocolateChunkGeometry(seed + 1), createChocolateChunkGeometry(seed + 4.2)],
    [seed],
  )
  const saltGeometry = useMemo(() => createSaltFlakeGeometry(), [])
  const crumbGeometry = useMemo(() => createCrumbGeometry(seed), [seed])

  // Conformal organic melted chocolate/caramel pools kept cleanly inside each chunk's fracture boundaries
  const pools = useMemo<PoolItem[]>(() => {
    const rand = seededRandom(Math.floor(seed * 1000) + 19)
    const count = look.chipStyle === 'pools' ? 7 : isWhiteChoc ? 4 : isCaramel ? 5 : 3
    const list: PoolItem[] = []
    for (let i = 0; i < count; i++) {
      const piece = i % COOKIE_SEAMS.length
      const rho = 0.24 + rand() * 0.44
      const tStart = cookieSeamAngle(piece, rho, seed) + 0.34
      let tEnd = cookieSeamAngle((piece + 1) % COOKIE_SEAMS.length, rho, seed) - 0.34
      if (tEnd <= tStart) tEnd += Math.PI * 2
      const theta = tStart + rand() * Math.max(0.2, tEnd - tStart)
      const cx = Math.cos(theta) * rho * 0.96
      const cz = Math.sin(theta) * rho * 0.96
      const rx = 0.11 + rand() * 0.09
      const rz = 0.09 + rand() * 0.09
      list.push({
        piece,
        geometry: createChocolatePoolGeometry(cx, cz, rx, rz, seed, seed * 10 + i * 3.7),
      })
    }
    return list
  }, [seed, look.chipStyle, isWhiteChoc, isCaramel])

  const drizzleGeos = useMemo(
    () => (isCaramel ? createCaramelDrizzleGeometries(seed) : []),
    [isCaramel, seed],
  )

  const toppings = useMemo<ToppingItem[]>(() => {
    const rand = seededRandom(Math.floor(seed * 1000) + 7)
    const list: ToppingItem[] = []
    const v = new THREE.Vector3()
    const chunkCount = look.chipStyle === 'chunks' ? 18 : isCaramel ? 14 : 10

    for (let i = 0; i < chunkCount; i++) {
      const rho = Math.sqrt(rand()) * 0.84
      const theta = rand() * Math.PI * 2
      const ux = Math.cos(theta) * rho
      const uz = Math.sin(theta) * rho
      const uy = Math.sqrt(Math.max(0, 1 - rho * rho))
      shapeCookieVertex(ux, uy, uz, seed, v)
      const kind: ToppingItem['kind'] =
        look.chipStyle === 'chunks' || (isCaramel && i % 2 === 0) ? 'chunk' : 'chip'
      const s = 0.72 + rand() * 0.55
      list.push({
        piece: pieceForCookiePoint(v.x, v.z, seed),
        kind,
        variant: i % 2,
        position: v.clone().add(new THREE.Vector3(0, kind === 'chunk' ? -0.015 : -0.02, 0)),
        rotation: new THREE.Euler((rand() - 0.5) * 0.5, rand() * Math.PI * 2, (rand() - 0.5) * 0.5),
        scale:
          kind === 'chunk'
            ? new THREE.Vector3(s * 0.95, s * 0.72, s * 0.9)
            : new THREE.Vector3(s, s, s),
      })
    }

    // Flaky sea salt crystals on Classic Chocolate Chip and Caramel Crunch
    if (look.chipStyle === 'pools' || isCaramel) {
      for (let i = 0; i < 18; i++) {
        const rho = Math.sqrt(rand()) * 0.78
        const theta = rand() * Math.PI * 2
        const ux = Math.cos(theta) * rho
        const uz = Math.sin(theta) * rho
        const uy = Math.sqrt(Math.max(0, 1 - rho * rho))
        shapeCookieVertex(ux, uy, uz, seed, v)
        const s = 0.7 + rand() * 0.75
        list.push({
          piece: pieceForCookiePoint(v.x, v.z, seed),
          kind: 'salt',
          variant: 0,
          position: v.clone().add(new THREE.Vector3(0, 0.008, 0)),
          rotation: new THREE.Euler(rand() * 0.6, rand() * Math.PI * 2, rand() * 0.6),
          scale: new THREE.Vector3(s, s * 0.8, s),
        })
      }
    }

    return list
  }, [seed, look.chipStyle, isCaramel])

  // Gooey melted chocolate strands stretching across the seam when broken
  const strands = useMemo(() => {
    const rand = seededRandom(Math.floor(seed * 100) + 55)
    return [0, 1, 2].map((seamIdx) => {
      const a = [0.25, 2.35, 4.48][seamIdx]
      const r = 0.35 + rand() * 0.35
      return {
        x: Math.cos(a) * r,
        y: 0.05 + (rand() - 0.5) * 0.05,
        z: Math.sin(a) * r,
        rotY: -a,
        thickness: 0.015 + rand() * 0.014,
      }
    })
  }, [seed])

  const crumbs = useMemo(() => {
    const rand = seededRandom(Math.floor(seed * 100) + 31)
    return Array.from({ length: 32 }, () => {
      const a = rand() * Math.PI * 2
      const r = 0.15 + rand() * 0.75
      return {
        start: new THREE.Vector3(Math.cos(a) * r, 0.04 + rand() * 0.08, Math.sin(a) * r),
        velocity: new THREE.Vector3(Math.cos(a) * (0.55 + rand() * 0.9), 0.7 + rand() * 1.15, Math.sin(a) * (0.55 + rand() * 0.9)),
        scale: 0.55 + rand() * 1.25,
        spin: (rand() - 0.5) * 8,
      }
    })
  }, [seed])

  // Gooey melted chocolate pockets embedded inside the broken interior seams
  const innerPockets = useMemo(() => {
    const rand = seededRandom(Math.floor(seed * 100) + 91)
    return [0, 1, 2].flatMap((piece) => {
      const seamAngle = cookieSeamAngle(piece, 0.45, seed)
      const r1 = 0.34 + rand() * 0.25
      const r2 = 0.56 + rand() * 0.2
      return [
        {
          piece,
          pos: new THREE.Vector3(Math.cos(seamAngle) * r1, 0.03 + (rand() - 0.5) * 0.04, Math.sin(seamAngle) * r1),
          scale: new THREE.Vector3(0.75, 0.45, 0.75),
          rot: new THREE.Euler(rand(), rand(), rand()),
        },
        {
          piece,
          pos: new THREE.Vector3(Math.cos(seamAngle) * r2, 0.02 + (rand() - 0.5) * 0.03, Math.sin(seamAngle) * r2),
          scale: new THREE.Vector3(0.58, 0.38, 0.58),
          rot: new THREE.Euler(rand(), rand(), rand()),
        },
      ]
    })
  }, [seed])

  const rootRef = useRef<THREE.Group>(null)
  const pieceRefs = useRef<(THREE.Group | null)[]>([])
  const strandRefs = useRef<(THREE.Mesh | null)[]>([])
  const drizzleGroupRef = useRef<THREE.Group>(null)
  const crumbRef = useRef<THREE.InstancedMesh>(null)
  const broken = useRef(Boolean(open))
  const hovered = useRef(false)
  const internalBreak = useRef(0)
  const hoverAmt = useRef(0)
  const lastBreak = useRef(-1)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useEffect(() => {
    if (open !== undefined) broken.current = open
  }, [open])

  useEffect(() => {
    return () => {
      chunks.forEach((c) => c.geometry.dispose())
      chunkMaterials.forEach((m) => m.dispose())
    }
  }, [chunks, chunkMaterials])

  useEffect(() => {
    return () => {
      pools.forEach((p) => p.geometry.dispose())
      drizzleGeos.forEach((g) => g.dispose())
    }
  }, [pools, drizzleGeos])

  useEffect(() => {
    return () => {
      chipGeometry.dispose()
      chunkVariantGeos.forEach((g) => g.dispose())
      saltGeometry.dispose()
      crumbGeometry.dispose()
      chocolateMaterial.dispose()
      caramelMaterial.dispose()
      toffeeMaterial.dispose()
      saltMaterial.dispose()
      crumbMaterial.dispose()
    }
  }, [
    chipGeometry,
    chunkVariantGeos,
    saltGeometry,
    crumbGeometry,
    chocolateMaterial,
    caramelMaterial,
    toffeeMaterial,
    saltMaterial,
    crumbMaterial,
  ])

  useFrame((state, delta) => {
    let b: number
    if (getBreak) {
      b = getBreak()
    } else {
      const target = broken.current ? 1 : 0
      internalBreak.current = THREE.MathUtils.damp(internalBreak.current, target, 4.4, delta)
      b = internalBreak.current
    }
    const eased = easeOut(Math.min(1, Math.max(0, b)))
    const t = state.clock.elapsedTime

    if (interactive && rootRef.current) {
      hoverAmt.current = THREE.MathUtils.damp(hoverAmt.current, hovered.current ? 1 : 0, 6.5, delta)
      rootRef.current.scale.setScalar(1 + hoverAmt.current * 0.04)
      rootRef.current.position.y = hoverAmt.current * 0.06
    }

    chunks.forEach((piece, i) => {
      const group = pieceRefs.current[i]
      if (!group) return
      if (eased > 0.005 || eased !== lastBreak.current) {
        const dx = Math.cos(piece.midAngle)
        const dz = Math.sin(piece.midAngle)
        const spread = 0.45 * eased
        const bob = Math.sin(t * 1.45 + i * 2.1) * 0.024 * eased
        group.position.set(dx * spread, 0.1 * eased * (1 + (i % 2) * 0.55) + bob, dz * spread)
        const tilt = (i % 2 === 0 ? 1 : -1) * 0.24
        group.rotation.set(
          dz * tilt * eased + Math.cos(t * 1.1 + i) * 0.025 * eased,
          tilt * 0.25 * eased,
          -dx * tilt * eased,
        )
      }
    })

    if (drizzleGroupRef.current) {
      const fadeOut = Math.max(0, 1 - eased * 4.5)
      drizzleGroupRef.current.visible = fadeOut > 0.02
      caramelMaterial.opacity = fadeOut
    }

    strandRefs.current.forEach((mesh) => {
      if (!mesh) return
      const visible = eased > 0.02 && eased < 0.78
      mesh.visible = visible
      if (visible) {
        const stretch = 0.12 + eased * 0.52
        const thin = Math.max(0.18, 1 - eased * 1.1)
        mesh.scale.set(thin, stretch, thin)
      }
    })

    if (crumbRef.current && eased !== lastBreak.current) {
      crumbs.forEach((crumb, i) => {
        const visible = eased > 0.02
        dummy.position
          .copy(crumb.start)
          .addScaledVector(crumb.velocity, eased * 0.78)
          .add(new THREE.Vector3(0, -1.05 * eased * eased, 0))
        dummy.rotation.set(crumb.spin * eased, crumb.spin * 0.65 * eased, crumb.spin * 0.3 * eased)
        dummy.scale.setScalar(visible ? crumb.scale * Math.min(1, eased * 4.5) : 0)
        dummy.updateMatrix()
        crumbRef.current!.setMatrixAt(i, dummy.matrix)
      })
      crumbRef.current.instanceMatrix.needsUpdate = true
    }

    lastBreak.current = eased
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive || e.delta > 5) return
    e.stopPropagation()
    broken.current = !broken.current
    onToggle?.(broken.current)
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
      {chunks.map((chunk, i) => (
        <group
          key={i}
          ref={(el) => {
            pieceRefs.current[i] = el
          }}
        >
          <mesh geometry={chunk.geometry} material={chunkMaterials} castShadow receiveShadow />

          {pools
            .filter((p) => p.piece === i)
            .map((pool, j) => (
              <mesh
                key={`pool-${j}`}
                geometry={pool.geometry}
                material={isCaramel && j % 2 === 0 ? caramelMaterial : chocolateMaterial}
                receiveShadow
              />
            ))}

          {innerPockets
            .filter((p) => p.piece === i)
            .map((p, j) => (
              <mesh
                key={`inner-${j}`}
                geometry={chunkVariantGeos[j % 2]}
                material={chocolateMaterial}
                position={p.pos}
                rotation={p.rot}
                scale={p.scale}
              />
            ))}

          {toppings
            .filter((t) => t.piece === i)
            .map((t, j) => (
              <mesh
                key={`top-${j}`}
                geometry={
                  t.kind === 'salt'
                    ? saltGeometry
                    : t.kind === 'chunk'
                      ? chunkVariantGeos[t.variant]
                      : chipGeometry
                }
                material={
                  t.kind === 'salt'
                    ? saltMaterial
                    : isCaramel && t.kind === 'chunk'
                      ? toffeeMaterial
                      : chocolateMaterial
                }
                position={t.position}
                rotation={t.rotation}
                scale={t.scale}
                castShadow={t.kind === 'chunk'}
                receiveShadow
              />
            ))}
        </group>
      ))}

      {drizzleGeos.length > 0 && (
        <group ref={drizzleGroupRef}>
          {drizzleGeos.map((geo, i) => (
            <mesh key={i} geometry={geo} material={caramelMaterial} receiveShadow />
          ))}
        </group>
      )}

      {strands.map((s, i) => (
        <mesh
          key={`strand-${i}`}
          ref={(el) => {
            strandRefs.current[i] = el
          }}
          position={[s.x, s.y, s.z]}
          rotation={[0, s.rotY, Math.PI / 2]}
          material={isCaramel ? caramelMaterial : chocolateMaterial}
          visible={false}
        >
          <cylinderGeometry args={[s.thickness * 0.7, s.thickness, 1, 8]} />
        </mesh>
      ))}

      <instancedMesh ref={crumbRef} args={[crumbGeometry, crumbMaterial, crumbs.length]} frustumCulled={false} />
    </group>
  )
}
