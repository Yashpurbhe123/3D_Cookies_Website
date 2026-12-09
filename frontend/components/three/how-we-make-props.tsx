'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createChipGeometry, createChocolateChunkGeometry } from './geometry'
import { fbm, seededRandom } from './noise'
import { getChocolateMaps, getPowderMaps, getWalnutMaps } from './textures'

/** Smooth, indexed sculpted cookie dough mound with organic scoop lobes and pan-rest bottom. */
export function createDoughGeometry(radius = 0.42) {
  const geo = new THREE.SphereGeometry(radius, 64, 48)
  const pos = geo.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const dir = v.clone().normalize()
    // Soft hand-scooped organic surface undulations (continuous across UV seam via dir coords)
    const lobe = (fbm(dir.x * 2.5 + 1.4, dir.y * 2.5 - 0.6, dir.z * 2.5 + 2.2, 4) - 0.5) * 0.16
    const fold = Math.sin(dir.x * 5.2 + dir.z * 4.4) * 0.028 * Math.max(0, dir.y)
    const r = radius * (0.94 + lobe + fold)
    const squash = dir.y < 0 ? 0.68 : 0.92
    v.set(dir.x * r, dir.y * r * squash, dir.z * r)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  return geo
}

/** Smooth soft sculpted mound for heaped sifted flour, brown sugar, and cocoa. */
export function createSculptedHeapGeometry(radius = 0.34, height = 0.24) {
  const geo = new THREE.SphereGeometry(radius, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.54)
  const pos = geo.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const dir = v.clone().normalize()
    const softRidge = (fbm(dir.x * 3.1 + 0.5, dir.y * 3.1, dir.z * 3.1 + 1.1, 3) - 0.5) * 0.1
    const rFrac = Math.hypot(v.x, v.z) / radius
    const crest = Math.cos(rFrac * Math.PI * 0.45) * height
    pos.setXYZ(i, v.x * (1 + softRidge), Math.max(0, crest * (0.85 + softRidge * 1.4)), v.z * (1 + softRidge))
  }
  geo.computeVertexNormals()
  return geo
}

/** Lathed spun-metal mixing bowl with rolled rim lip and hollow basin. */
export function createBowlGeometry(radius = 1.65, height = 1.1) {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.04),
    new THREE.Vector2(radius * 0.42, 0.04),
    new THREE.Vector2(radius * 0.48, 0.09),
    new THREE.Vector2(radius * 0.78, height * 0.34),
    new THREE.Vector2(radius * 0.96, height * 0.72),
    new THREE.Vector2(radius * 1.03, height * 0.96),
    new THREE.Vector2(radius * 1.07, height),
    new THREE.Vector2(radius * 1.04, height * 1.03),
    new THREE.Vector2(radius * 0.97, height * 0.98),
    new THREE.Vector2(radius * 0.9, height * 0.72),
    new THREE.Vector2(radius * 0.72, height * 0.36),
    new THREE.Vector2(radius * 0.42, 0.14),
    new THREE.Vector2(0.0, 0.12),
  ]
  const geo = new THREE.LatheGeometry(pts, 56)
  geo.computeVertexNormals()
  return geo
}

/** Shallow artisanal ceramic tasting dish for powders and sugars. */
export function createRamekinGeometry(radius = 0.4, height = 0.15) {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.62, 0),
    new THREE.Vector2(radius * 0.72, height * 0.2),
    new THREE.Vector2(radius * 0.96, height * 0.88),
    new THREE.Vector2(radius * 1.03, height),
    new THREE.Vector2(radius * 0.95, height * 1.02),
    new THREE.Vector2(radius * 0.86, height * 0.82),
    new THREE.Vector2(radius * 0.64, height * 0.25),
    new THREE.Vector2(0, height * 0.22),
  ]
  const geo = new THREE.LatheGeometry(pts, 36)
  geo.computeVertexNormals()
  return geo
}

/** Shallow artisanal ceramic platter for Stage 09 & 10 plating. */
export function createPlatterGeometry(radius = 2.65) {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.74, 0),
    new THREE.Vector2(radius * 0.86, 0.06),
    new THREE.Vector2(radius * 1.0, 0.22),
    new THREE.Vector2(radius * 0.98, 0.25),
    new THREE.Vector2(radius * 0.84, 0.11),
    new THREE.Vector2(radius * 0.72, 0.075),
    new THREE.Vector2(0, 0.07),
  ]
  const geo = new THREE.LatheGeometry(pts, 56)
  geo.computeVertexNormals()
  return geo
}

/** Sculpted cream carafe pitcher with flared spout rim. */
export function createFlaskGeometry(scale = 1) {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.22 * scale, 0),
    new THREE.Vector2(0.27 * scale, 0.22 * scale),
    new THREE.Vector2(0.22 * scale, 0.45 * scale),
    new THREE.Vector2(0.13 * scale, 0.6 * scale),
    new THREE.Vector2(0.17 * scale, 0.71 * scale),
    new THREE.Vector2(0.14 * scale, 0.72 * scale),
    new THREE.Vector2(0.1 * scale, 0.6 * scale),
    new THREE.Vector2(0, 0.58 * scale),
  ]
  const geo = new THREE.LatheGeometry(pts, 36)
  geo.computeVertexNormals()
  return geo
}

/** Crinkled parchment paper plane over the baking sheet. */
export function createParchmentGeometry(width = 3.85, depth = 2.55) {
  const geo = new THREE.PlaneGeometry(width, depth, 28, 20)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const edge = Math.max(Math.abs(x) / (width * 0.5), Math.abs(z) / (depth * 0.5))
    const crinkle = (fbm(x * 2.1, z * 2.1, 4.2, 3) - 0.5) * 0.032
    const edgeCurl = Math.pow(Math.max(0, edge - 0.84) / 0.16, 2) * 0.055
    pos.setY(i, crinkle + edgeCurl)
  }
  geo.computeVertexNormals()
  return geo
}

export function SpunBowl({ radius = 1.65, height = 1.1 }: { radius?: number; height?: number }) {
  const geo = useMemo(() => createBowlGeometry(radius, height), [radius, height])
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#dfd0bc',
        metalness: 0.76,
        roughness: 0.22,
        clearcoat: 0.35,
        clearcoatRoughness: 0.2,
        envMapIntensity: 1.45,
      }),
    [],
  )
  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c98849',
        metalness: 0.86,
        roughness: 0.24,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      geo.dispose()
      mat.dispose()
      ringMat.dispose()
    }
  }, [geo, mat, ringMat])

  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <mesh position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} material={ringMat}>
        <torusGeometry args={[radius * 0.46, 0.035, 14, 42]} />
      </mesh>
    </group>
  )
}

export function StandMixer({
  beaterOrbitRef,
  paddleSpinRef,
  tiltHeadRef,
}: {
  beaterOrbitRef: React.RefObject<THREE.Group | null>
  paddleSpinRef: React.RefObject<THREE.Group | null>
  tiltHeadRef: React.RefObject<THREE.Group | null>
}) {
  const bodyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2c1710',
        metalness: 0.28,
        roughness: 0.22,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.35,
      }),
    [],
  )
  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d49653',
        metalness: 0.86,
        roughness: 0.2,
        envMapIntensity: 1.4,
      }),
    [],
  )
  const steelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e6e1d8',
        metalness: 0.9,
        roughness: 0.16,
        envMapIntensity: 1.45,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      bodyMat.dispose()
      brassMat.dispose()
      steelMat.dispose()
    }
  }, [bodyMat, brassMat, steelMat])

  return (
    <group>
      <mesh position={[0, -0.09, -0.15]} material={bodyMat} castShadow receiveShadow>
        <boxGeometry args={[2.75, 0.18, 3.65]} />
      </mesh>
      <mesh position={[0, 0.01, -0.05]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
        <torusGeometry args={[0.88, 0.03, 12, 40]} />
      </mesh>
      <mesh position={[0, 1.05, -1.78]} rotation={[-0.12, 0, 0]} material={bodyMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.56, 2.25, 28]} />
      </mesh>

      <group ref={tiltHeadRef} position={[0, 2.02, -1.62]}>
        <group position={[0, 0, 0.92]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={bodyMat} castShadow>
            <capsuleGeometry args={[0.5, 1.65, 14, 28]} />
          </mesh>
          <mesh position={[0, 0.04, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
            <torusGeometry args={[0.515, 0.025, 12, 32]} />
          </mesh>
          <mesh position={[0.52, 0.05, -0.25]} rotation={[0, 0, Math.PI / 2]} material={brassMat}>
            <cylinderGeometry args={[0.14, 0.14, 0.1, 20]} />
          </mesh>
          <mesh position={[0, -0.02, 1.32]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
            <cylinderGeometry args={[0.2, 0.22, 0.12, 24]} />
          </mesh>

          <group ref={beaterOrbitRef} position={[0, -0.42, 0.7]}>
            <group ref={paddleSpinRef} position={[0.18, 0, 0]}>
              <mesh position={[0, -0.45, 0]} material={steelMat} castShadow>
                <cylinderGeometry args={[0.04, 0.04, 0.92, 16]} />
              </mesh>
              <mesh position={[0, -0.9, 0]} material={steelMat} castShadow>
                <torusGeometry args={[0.38, 0.032, 12, 24]} />
              </mesh>
              <mesh position={[0, -0.9, 0]} rotation={[0, Math.PI / 2, 0]} material={steelMat}>
                <torusGeometry args={[0.36, 0.026, 12, 24]} />
              </mesh>
              <mesh position={[0, -0.92, 0]} material={steelMat}>
                <boxGeometry args={[0.05, 0.72, 0.05]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}

export function BakingTray({ parchmentScale = 1 }: { parchmentScale?: number }) {
  const parchmentGeo = useMemo(() => createParchmentGeometry(3.85, 2.55), [])
  const trayMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#1d1310',
        metalness: 0.72,
        roughness: 0.34,
        clearcoat: 0.2,
        envMapIntensity: 1.15,
      }),
    [],
  )
  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d19457',
        metalness: 0.85,
        roughness: 0.24,
      }),
    [],
  )
  const parchmentMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efe1c9',
        roughness: 0.92,
        side: THREE.DoubleSide,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      parchmentGeo.dispose()
      trayMat.dispose()
      brassMat.dispose()
      parchmentMat.dispose()
    }
  }, [parchmentGeo, trayMat, brassMat, parchmentMat])

  return (
    <group>
      <mesh position={[0, 0, 0]} material={trayMat} castShadow receiveShadow>
        <boxGeometry args={[4.15, 0.07, 2.85]} />
      </mesh>
      <mesh position={[0, 0.055, 1.4]} material={trayMat} castShadow>
        <boxGeometry args={[4.18, 0.07, 0.07]} />
      </mesh>
      <mesh position={[0, 0.055, -1.4]} material={trayMat} castShadow>
        <boxGeometry args={[4.18, 0.07, 0.07]} />
      </mesh>
      <mesh position={[-2.06, 0.055, 0]} material={trayMat} castShadow>
        <boxGeometry args={[0.07, 0.07, 2.85]} />
      </mesh>
      <mesh position={[2.06, 0.055, 0]} material={trayMat} castShadow>
        <boxGeometry args={[0.07, 0.07, 2.85]} />
      </mesh>
      <mesh position={[-2.18, 0.06, 0]} material={brassMat}>
        <boxGeometry args={[0.06, 0.05, 1.1]} />
      </mesh>
      <mesh position={[2.18, 0.06, 0]} material={brassMat}>
        <boxGeometry args={[0.06, 0.05, 1.1]} />
      </mesh>
      <mesh
        position={[0, 0.055, 0]}
        scale={[parchmentScale, 1, parchmentScale]}
        geometry={parchmentGeo}
        material={parchmentMat}
        receiveShadow
      />
    </group>
  )
}

/** Proportionally crisp commercial stone-deck bakery oven framed completely inside desktop/mobile viewports. */
export function BakeryOven({
  doorRef,
  coilMatRef,
  glowLightRef,
}: {
  doorRef: React.RefObject<THREE.Group | null>
  coilMatRef: React.RefObject<THREE.MeshStandardMaterial | null>
  glowLightRef: React.RefObject<THREE.PointLight | null>
}) {
  const shellMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#22140f',
        metalness: 0.58,
        roughness: 0.3,
        clearcoat: 0.4,
      }),
    [],
  )
  const deckMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#482c1e',
        roughness: 0.92,
      }),
    [],
  )
  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d49653',
        metalness: 0.88,
        roughness: 0.22,
      }),
    [],
  )
  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffce99',
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
        clearcoat: 1,
        depthWrite: false,
      }),
    [],
  )
  const coilMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3d1709',
        emissive: '#ff721c',
        emissiveIntensity: 0.45,
        roughness: 0.38,
      }),
    [],
  )
  const gaugeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2e1608',
        emissive: '#ffab52',
        emissiveIntensity: 1.1,
      }),
    [],
  )

  useEffect(() => {
    coilMatRef.current = coilMat
    return () => {
      coilMatRef.current = null
      shellMat.dispose()
      deckMat.dispose()
      brassMat.dispose()
      glassMat.dispose()
      coilMat.dispose()
      gaugeMat.dispose()
    }
  }, [shellMat, deckMat, brassMat, glassMat, coilMat, gaugeMat, coilMatRef])

  return (
    <group>
      {/* Back firebrick wall, hearth deck, insulated roof & steel cheeks */}
      <mesh position={[0, 0.42, -1.8]} material={deckMat} receiveShadow>
        <boxGeometry args={[4.45, 1.95, 0.2]} />
      </mesh>
      <mesh position={[0, -0.52, -0.05]} material={deckMat} receiveShadow>
        <boxGeometry args={[4.45, 0.18, 3.45]} />
      </mesh>
      <mesh position={[0, 1.46, -0.05]} material={shellMat} castShadow>
        <boxGeometry args={[4.75, 0.32, 3.6]} />
      </mesh>
      <mesh position={[-2.24, 0.42, -0.05]} material={shellMat} castShadow>
        <boxGeometry args={[0.24, 2.02, 3.5]} />
      </mesh>
      <mesh position={[2.24, 0.42, -0.05]} material={shellMat} castShadow>
        <boxGeometry args={[0.24, 2.02, 3.5]} />
      </mesh>

      {/* Four solid brushed brass bakery legs */}
      {[
        [-2.05, -0.78, 1.45],
        [2.05, -0.78, 1.45],
        [-2.05, -0.78, -1.55],
        [2.05, -0.78, -1.55],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} material={brassMat}>
          <cylinderGeometry args={[0.1, 0.08, 0.36, 16]} />
        </mesh>
      ))}

      {/* Top Fascia Brass Trim & Illuminated Dial Gauges */}
      <mesh position={[0, 1.47, 1.78]} material={brassMat}>
        <boxGeometry args={[4.3, 0.07, 0.05]} />
      </mesh>
      {[-1.55, -1.15, 1.15, 1.55].map((x) => (
        <group key={x} position={[x, 1.47, 1.81]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
            <cylinderGeometry args={[0.085, 0.085, 0.07, 18]} />
          </mesh>
          <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]} material={gaugeMat}>
            <cylinderGeometry args={[0.045, 0.045, 0.02, 16]} />
          </mesh>
        </group>
      ))}

      {/* Glowing Top Oven Heating Elements */}
      {[-0.75, 0, 0.75].map((x) => (
        <mesh key={x} position={[x, 1.2, -0.05]} rotation={[Math.PI / 2, 0, 0]} material={coilMat}>
          <cylinderGeometry args={[0.04, 0.04, 2.9, 12]} />
        </mesh>
      ))}

      {/* Interior warm amber oven light */}
      <pointLight ref={glowLightRef} position={[0, 0.85, 0.15]} color="#ff9338" intensity={1.8} distance={9} decay={2} />

      {/* Hinged Brass + Glass Viewing Door */}
      <group ref={doorRef} position={[0, -0.42, 1.72]}>
        <mesh position={[0, 0.11, 0]} material={shellMat}>
          <boxGeometry args={[4.25, 0.22, 0.1]} />
        </mesh>
        <mesh position={[0, 1.66, 0]} material={shellMat}>
          <boxGeometry args={[4.25, 0.22, 0.1]} />
        </mesh>
        <mesh position={[-2.0, 0.88, 0]} material={shellMat}>
          <boxGeometry args={[0.26, 1.7, 0.1]} />
        </mesh>
        <mesh position={[2.0, 0.88, 0]} material={shellMat}>
          <boxGeometry args={[0.26, 1.7, 0.1]} />
        </mesh>
        <mesh position={[0, 0.88, 0]} material={glassMat}>
          <boxGeometry args={[3.72, 1.32, 0.035]} />
        </mesh>
        {/* Heavy brushed brass handle */}
        <mesh position={[0, 1.66, 0.16]} rotation={[0, 0, Math.PI / 2]} material={brassMat}>
          <cylinderGeometry args={[0.04, 0.04, 3.1, 16]} />
        </mesh>
        {[-1.35, 1.35].map((x) => (
          <mesh key={x} position={[x, 1.66, 0.09]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
            <cylinderGeometry args={[0.04, 0.04, 0.15, 12]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function CeramicPlatter() {
  const geo = useMemo(() => createPlatterGeometry(2.65), [])
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f3e7d4',
        roughness: 0.28,
        clearcoat: 0.72,
        clearcoatRoughness: 0.18,
        envMapIntensity: 1.1,
      }),
    [],
  )
  const rimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c98849',
        roughness: 0.45,
        metalness: 0.35,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      geo.dispose()
      mat.dispose()
      rimMat.dispose()
    }
  }, [geo, mat, rimMat])

  return (
    <group>
      <mesh geometry={geo} material={mat} receiveShadow castShadow />
      <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]} material={rimMat}>
        <torusGeometry args={[2.62, 0.022, 12, 64]} />
      </mesh>
    </group>
  )
}

/** Smooth beveled rounded-rectangle slab geometry (for boards, butter blocks, slate tiles, chocolate pips). */
function createRoundedSlabGeometry(width: number, height: number, depth: number, radius: number, bevel = 0.012) {
  const w = Math.max(0.02, width - bevel * 2)
  const d = Math.max(0.02, depth - bevel * 2)
  const r = Math.min(radius, w * 0.45, d * 0.45)
  const hw = w * 0.5
  const hd = d * 0.5

  const shape = new THREE.Shape()
  shape.moveTo(-hw + r, -hd)
  shape.lineTo(hw - r, -hd)
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r)
  shape.lineTo(hw, hd - r)
  shape.quadraticCurveTo(hw, hd, hw - r, hd)
  shape.lineTo(-hw + r, hd)
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r)
  shape.lineTo(-hw, -hd + r)
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd)

  const extrudeDepth = Math.max(0.008, height - bevel * 2)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 8,
  })
  geo.rotateX(-Math.PI / 2)
  geo.center()

  // Project clean planar UVs across XZ so PBR wood/chocolate grain textures never streak on top faces
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / width + 0.5, pos.getZ(i) / depth + 0.5)
  }
  uv.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}

/** Authentic round-shouldered apothecary bottle silhouette grounded cleanly at y = 0. */
function createDropperBottleGeometry() {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.178, 0.025),
    new THREE.Vector2(0.18, 0.29),
    new THREE.Vector2(0.168, 0.34),
    new THREE.Vector2(0.1, 0.39),
    new THREE.Vector2(0.068, 0.42),
    new THREE.Vector2(0.072, 0.46),
    new THREE.Vector2(0.056, 0.465),
    new THREE.Vector2(0.056, 0.4),
    new THREE.Vector2(0, 0.39),
  ]
  const geo = new THREE.LatheGeometry(pts, 36)
  geo.computeVertexNormals()
  return geo
}

/** Classic pinched rubber pipette dropper bulb sitting atop the vanilla bottle collar. */
function createDropperBulbGeometry() {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.072, 0),
    new THREE.Vector2(0.072, 0.03),
    new THREE.Vector2(0.048, 0.045),
    new THREE.Vector2(0.052, 0.085),
    new THREE.Vector2(0.042, 0.145),
    new THREE.Vector2(0.022, 0.178),
    new THREE.Vector2(0, 0.186),
  ]
  const geo = new THREE.LatheGeometry(pts, 28)
  geo.computeVertexNormals()
  return geo
}

/** Gourmet sculpted 100%-eggless artisan baking ingredients with tactile PBR textures. */
export function IngredientSet({ itemRefs }: { itemRefs: React.MutableRefObject<(THREE.Group | null)[]> }) {
  const heapGeo = useMemo(() => createSculptedHeapGeometry(0.32, 0.24), [])
  const dishGeo = useMemo(() => createRamekinGeometry(0.39, 0.16), [])
  const glassDishGeo = useMemo(() => createRamekinGeometry(0.37, 0.175), [])
  const chipGeo = useMemo(() => createChipGeometry(), [])
  const chunkGeo = useMemo(() => createChocolateChunkGeometry(1.15), [])
  const carafeGeo = useMemo(() => createFlaskGeometry(0.92), [])
  const bottleGeo = useMemo(() => createDropperBottleGeometry(), [])
  const bulbGeo = useMemo(() => createDropperBulbGeometry(), [])
  const cupGeo = useMemo(() => new THREE.SphereGeometry(0.08, 18, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), [])

  // Beveled culinary boards, butter blocks/pats, and tempered chocolate bar tiles
  const woodBoardGeo = useMemo(() => createRoundedSlabGeometry(0.84, 0.048, 0.58, 0.065, 0.012), [])
  const butterBlockGeo = useMemo(() => createRoundedSlabGeometry(0.4, 0.155, 0.24, 0.022, 0.015), [])
  const butterPatGeo = useMemo(() => createRoundedSlabGeometry(0.095, 0.042, 0.21, 0.014, 0.008), [])
  const butterKnifeBladeGeo = useMemo(() => createRoundedSlabGeometry(0.24, 0.009, 0.052, 0.022, 0.003), [])
  const slateTileGeo = useMemo(() => createRoundedSlabGeometry(0.84, 0.034, 0.6, 0.045, 0.009), [])
  const chocBaseGeo = useMemo(() => createRoundedSlabGeometry(0.52, 0.044, 0.35, 0.016, 0.009), [])
  const chocPipGeo = useMemo(() => createRoundedSlabGeometry(0.145, 0.036, 0.145, 0.012, 0.013), [])
  const chocBrokenShardGeo = useMemo(() => createRoundedSlabGeometry(0.28, 0.04, 0.2, 0.014, 0.01), [])

  const carafeHandleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.12, 0.52, 0),
      new THREE.Vector3(0.32, 0.5, 0),
      new THREE.Vector3(0.34, 0.24, 0),
      new THREE.Vector3(0.22, 0.15, 0),
    ])
    return new THREE.TubeGeometry(curve, 20, 0.024, 12, false)
  }, [])

  const vanillaPodGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 0.012, 0.025),
      new THREE.Vector3(-0.07, 0.016, -0.005),
      new THREE.Vector3(0.08, 0.015, 0.005),
      new THREE.Vector3(0.22, 0.01, -0.025),
    ])
    return new THREE.TubeGeometry(curve, 24, 0.016, 10, false)
  }, [])

  // Single cached texture set shared cleanly across props (zero extra lag on load)
  const powderMaps = useMemo(() => getPowderMaps(), [])
  const chocMaps = useMemo(() => getChocolateMaps(), [])
  const woodMaps = useMemo(() => getWalnutMaps(), [])

  const mats = useMemo(
    () => ({
      flour: new THREE.MeshStandardMaterial({
        color: '#faf3e7',
        map: powderMaps.map,
        normalMap: powderMaps.normalMap,
        normalScale: new THREE.Vector2(0.65, 0.65),
        roughness: 0.97,
      }),
      butter: new THREE.MeshPhysicalMaterial({
        color: '#f2ca63',
        roughness: 0.24,
        clearcoat: 0.42,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.15,
      }),
      parchmentWrap: new THREE.MeshStandardMaterial({
        color: '#f5ead6',
        roughness: 0.88,
        metalness: 0.02,
      }),
      walnutWood: new THREE.MeshStandardMaterial({
        color: '#6b4227',
        map: woodMaps.map,
        normalMap: woodMaps.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: woodMaps.roughnessMap,
        roughness: 0.72,
      }),
      slate: new THREE.MeshStandardMaterial({
        color: '#201815',
        map: powderMaps.map,
        normalMap: powderMaps.normalMap,
        normalScale: new THREE.Vector2(0.28, 0.28),
        roughness: 0.78,
        metalness: 0.12,
      }),
      brownSugar: new THREE.MeshStandardMaterial({
        color: '#9c511c',
        map: powderMaps.map,
        normalMap: powderMaps.normalMap,
        normalScale: new THREE.Vector2(1.2, 1.2),
        roughnessMap: powderMaps.roughnessMap,
        roughness: 0.64,
      }),
      darkStoneware: new THREE.MeshPhysicalMaterial({
        color: '#2b1812',
        roughness: 0.34,
        clearcoat: 0.48,
        clearcoatRoughness: 0.22,
      }),
      whiteSugar: new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        map: powderMaps.map,
        normalMap: powderMaps.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.28,
        clearcoat: 0.82,
        clearcoatRoughness: 0.14,
      }),
      crystalGlass: new THREE.MeshPhysicalMaterial({
        color: '#eef4f8',
        transparent: true,
        opacity: 0.42,
        roughness: 0.06,
        metalness: 0.05,
        clearcoat: 1,
        reflectivity: 0.9,
      }),
      choc: new THREE.MeshPhysicalMaterial({
        color: '#1e0b04',
        normalMap: chocMaps.normalMap,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughnessMap: chocMaps.roughnessMap,
        roughness: 0.14,
        clearcoat: 0.95,
        clearcoatRoughness: 0.07,
        envMapIntensity: 1.5,
      }),
      cocoa: new THREE.MeshStandardMaterial({
        color: '#34130a',
        map: powderMaps.map,
        normalMap: powderMaps.normalMap,
        normalScale: new THREE.Vector2(0.95, 0.95),
        roughness: 0.99,
      }),
      cream: new THREE.MeshPhysicalMaterial({
        color: '#f8efdc',
        roughness: 0.12,
        clearcoat: 0.92,
        clearcoatRoughness: 0.08,
      }),
      porcelain: new THREE.MeshPhysicalMaterial({
        color: '#f4ead8',
        roughness: 0.22,
        clearcoat: 0.72,
        clearcoatRoughness: 0.14,
      }),
      brass: new THREE.MeshStandardMaterial({ color: '#d49653', metalness: 0.88, roughness: 0.2, envMapIntensity: 1.4 }),
      steel: new THREE.MeshStandardMaterial({ color: '#e4dfd6', metalness: 0.9, roughness: 0.16, envMapIntensity: 1.45 }),
      copper: new THREE.MeshStandardMaterial({ color: '#bf7640', metalness: 0.84, roughness: 0.24, envMapIntensity: 1.35 }),
      amberGlass: new THREE.MeshPhysicalMaterial({
        color: '#6e2e0b',
        roughness: 0.07,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.55,
      }),
      rubberBlack: new THREE.MeshStandardMaterial({ color: '#1b1412', roughness: 0.62, metalness: 0.05 }),
      labelCream: new THREE.MeshStandardMaterial({ color: '#f3e5cf', roughness: 0.82 }),
      vanillaPod: new THREE.MeshPhysicalMaterial({ color: '#190a04', roughness: 0.34, clearcoat: 0.36 }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: '#eee1cd', roughness: 0.3, clearcoat: 0.52 }),
    }),
    [powderMaps, chocMaps, woodMaps],
  )

  useEffect(() => {
    return () => {
      heapGeo.dispose()
      dishGeo.dispose()
      glassDishGeo.dispose()
      chipGeo.dispose()
      chunkGeo.dispose()
      carafeGeo.dispose()
      bottleGeo.dispose()
      bulbGeo.dispose()
      cupGeo.dispose()
      woodBoardGeo.dispose()
      butterBlockGeo.dispose()
      butterPatGeo.dispose()
      butterKnifeBladeGeo.dispose()
      slateTileGeo.dispose()
      chocBaseGeo.dispose()
      chocPipGeo.dispose()
      chocBrokenShardGeo.dispose()
      carafeHandleGeo.dispose()
      vanillaPodGeo.dispose()
      Object.values(mats).forEach((m) => m.dispose())
    }
  }, [
    heapGeo,
    dishGeo,
    glassDishGeo,
    chipGeo,
    chunkGeo,
    carafeGeo,
    bottleGeo,
    bulbGeo,
    cupGeo,
    woodBoardGeo,
    butterBlockGeo,
    butterPatGeo,
    butterKnifeBladeGeo,
    slateTileGeo,
    chocBaseGeo,
    chocPipGeo,
    chocBrokenShardGeo,
    carafeHandleGeo,
    vanillaPodGeo,
    mats,
  ])

  const setRef = (i: number) => (el: THREE.Group | null) => {
    itemRefs.current[i] = el
  }

  return (
    <group>
      {/* 0: Unbleached Pastry Flour in Warm Ceramic Bowl with Wooden Flour Scoop */}
      <group ref={setRef(0)}>
        <mesh position={[0, -0.02, 0]} material={mats.walnutWood} castShadow>
          <cylinderGeometry args={[0.25, 0.27, 0.028, 32]} />
        </mesh>
        <mesh geometry={dishGeo} material={mats.ceramic} castShadow receiveShadow />
        <mesh position={[0, 0.045, 0]} scale={[1.02, 1.08, 1.02]} geometry={heapGeo} material={mats.flour} castShadow />
        <group position={[0.14, 0.19, 0.08]} rotation={[0.22, -0.55, -0.35]}>
          <mesh geometry={cupGeo} material={mats.walnutWood} castShadow />
          <mesh position={[0.14, 0.02, 0]} rotation={[0, 0, Math.PI / 2 - 0.12]} material={mats.walnutWood} castShadow>
            <cylinderGeometry args={[0.016, 0.02, 0.24, 12]} />
          </mesh>
        </group>
      </group>

      {/* 1: Cultured Butter Block, Parchment Cuff, Sliced Pats & Knife on Walnut Wood Board */}
      <group ref={setRef(1)}>
        <mesh position={[0, -0.1, 0]} geometry={woodBoardGeo} material={mats.walnutWood} castShadow receiveShadow />
        <mesh position={[-0.08, -0.005, -0.05]} rotation={[0, 0.08, 0]} geometry={butterBlockGeo} material={mats.butter} castShadow />
        {/* Crisp folded parchment wrapper cuff around left end of butter stick */}
        <mesh position={[-0.19, -0.005, -0.05]} rotation={[0, 0.08, 0]} material={mats.parchmentWrap} castShadow>
          <boxGeometry args={[0.19, 0.162, 0.248]} />
        </mesh>
        {/* Two cleanly sliced golden butter pats resting flat beside the block */}
        <mesh position={[0.2, -0.055, -0.03]} rotation={[0, -0.18, 0]} geometry={butterPatGeo} material={mats.butter} castShadow />
        <mesh position={[0.27, -0.055, 0.09]} rotation={[0, 0.28, 0]} geometry={butterPatGeo} material={mats.butter} castShadow />
        {/* Miniature butter spreader knife resting flat on front edge of walnut board */}
        <group position={[-0.06, -0.068, 0.17]} rotation={[0, 0.14, 0]}>
          <mesh position={[0.1, 0, 0]} geometry={butterKnifeBladeGeo} material={mats.steel} castShadow />
          <mesh position={[-0.1, 0.004, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.walnutWood} castShadow>
            <cylinderGeometry args={[0.017, 0.02, 0.19, 12]} />
          </mesh>
        </group>
      </group>

      {/* 2: Moist Muscovado Brown Sugar in Espresso Stoneware Dish with Raw Sugar Clumps */}
      <group ref={setRef(2)}>
        <mesh scale={[0.95, 0.96, 0.95]} geometry={dishGeo} material={mats.darkStoneware} castShadow receiveShadow />
        <mesh position={[0, 0.04, 0]} scale={[0.94, 1.08, 0.94]} geometry={heapGeo} material={mats.brownSugar} castShadow />
        {[
          [-0.08, 0.23, 0.06, 0.034],
          [0.09, 0.21, -0.04, 0.03],
          [0.01, 0.255, 0.01, 0.038],
          [-0.04, 0.2, -0.1, 0.028],
        ].map(([x, y, z, s], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[idx * 0.7, idx * 1.1, idx * 0.4]} material={mats.brownSugar}>
            <dodecahedronGeometry args={[s, 0]} />
          </mesh>
        ))}
      </group>

      {/* 3: Sparkling White Cane Sugar in Clear-Glass Gold-Rimmed Bowl */}
      <group ref={setRef(3)}>
        <mesh position={[0, 0.03, 0]} scale={[0.9, 1.02, 0.9]} geometry={heapGeo} material={mats.whiteSugar} castShadow />
        <mesh geometry={glassDishGeo} material={mats.crystalGlass} castShadow />
        <mesh position={[0, 0.175, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
          <torusGeometry args={[0.375, 0.011, 10, 40]} />
        </mesh>
        {[
          [0.04, 0.255, 0.02],
          [-0.06, 0.23, 0.05],
          [0.01, 0.24, -0.07],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[idx, idx * 0.8, 0.4]} material={mats.crystalGlass}>
            <octahedronGeometry args={[0.024, 0]} />
          </mesh>
        ))}
      </group>

      {/* 4: Broken 6-Square Tempered Couverture Chocolate Bar, Chips & Chunks on Slate Tile */}
      <group ref={setRef(4)}>
        <mesh position={[0, -0.1, 0]} geometry={slateTileGeo} material={mats.slate} castShadow receiveShadow />
        <group position={[-0.04, -0.055, -0.02]} rotation={[0, 0.14, 0]}>
          <mesh geometry={chocBaseGeo} material={mats.choc} castShadow />
          {[
            [-0.16, 0.036, -0.082],
            [0.0, 0.036, -0.082],
            [0.16, 0.036, -0.082],
            [-0.16, 0.036, 0.082],
            [0.0, 0.036, 0.082],
            [0.16, 0.036, 0.082],
          ].map(([x, y, z], idx) => (
            <mesh key={idx} position={[x, y, z]} geometry={chocPipGeo} material={mats.choc} castShadow />
          ))}
        </group>
        {/* Broken diagonal shard resting atop right corner */}
        <mesh
          position={[0.17, 0.005, 0.13]}
          rotation={[0.24, -0.45, -0.18]}
          geometry={chocBrokenShardGeo}
          material={mats.choc}
          castShadow
        />
        {/* Tempered chocolate drops & rough block chunk beside bar */}
        {[
          [-0.27, -0.065, 0.19, 1.35, 0.4],
          [-0.15, -0.065, 0.23, 1.2, 1.6],
          [0.29, -0.065, -0.17, 1.25, 2.5],
        ].map(([x, y, z, sc, ry], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[0.08, ry, 0]} scale={sc} geometry={chipGeo} material={mats.choc} castShadow />
        ))}
        <mesh position={[-0.29, -0.045, -0.15]} rotation={[0.12, 0.9, -0.08]} scale={1.1} geometry={chunkGeo} material={mats.choc} castShadow />
      </group>

      {/* 5: Deep Dutch Cocoa Powder in Hand-Spun Copper Tasting Bowl + Duster Sieve */}
      <group ref={setRef(5)}>
        <mesh geometry={dishGeo} material={mats.copper} castShadow receiveShadow />
        <mesh position={[0, 0.042, 0]} scale={[1.0, 1.06, 1.0]} geometry={heapGeo} material={mats.cocoa} castShadow />
        <group position={[0.1, 0.19, 0.04]} rotation={[0.08, -0.45, -0.12]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.steel}>
            <torusGeometry args={[0.105, 0.009, 10, 28]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.steel}>
            <cylinderGeometry args={[0.098, 0.098, 0.004, 24]} />
          </mesh>
          <mesh position={[0.22, 0.015, 0]} rotation={[0, 0, Math.PI / 2 - 0.14]} material={mats.steel} castShadow>
            <cylinderGeometry args={[0.008, 0.011, 0.25, 10]} />
          </mesh>
        </group>
      </group>

      {/* 6: Silky 100% Eggless Condensed Cream Porcelain Carafe with Visible Liquid Pool */}
      <group ref={setRef(6)}>
        <group position={[0, -0.24, 0]}>
          <mesh geometry={carafeGeo} material={mats.porcelain} castShadow receiveShadow />
          {/* Silky cream pool resting visibly near neck mouth */}
          <mesh position={[0, 0.565, 0]} material={mats.cream}>
            <cylinderGeometry args={[0.102, 0.098, 0.025, 24]} />
          </mesh>
          {/* Fused curved porcelain handle & brass neck collar */}
          <mesh geometry={carafeHandleGeo} material={mats.porcelain} castShadow />
          <mesh position={[0, 0.555, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
            <torusGeometry args={[0.125, 0.014, 10, 28]} />
          </mesh>
        </group>
      </group>

      {/* 7: Madagascar Vanilla Apothecary Bottle on Walnut Coaster & Grounded Vanilla Pods */}
      <group ref={setRef(7)}>
        <mesh position={[0, -0.22, 0]} material={mats.walnutWood} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.39, 0.032, 36]} />
        </mesh>
        <group position={[-0.08, -0.205, -0.04]}>
          <mesh geometry={bottleGeo} material={mats.amberGlass} castShadow />
          {/* Warm cotton apothecary label around barrel */}
          <mesh position={[0, 0.16, 0]} material={mats.labelCream}>
            <cylinderGeometry args={[0.183, 0.183, 0.17, 28, 1, true]} />
          </mesh>
          {/* Brass trim band & ribbed collar */}
          <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
            <torusGeometry args={[0.183, 0.006, 8, 28]} />
          </mesh>
          <mesh position={[0, 0.425, 0]} material={mats.brass}>
            <cylinderGeometry args={[0.078, 0.084, 0.055, 24]} />
          </mesh>
          {/* Pinched black silicone dropper pipette bulb */}
          <mesh position={[0, 0.452, 0]} geometry={bulbGeo} material={mats.rubberBlack} castShadow />
        </group>
        {/* Two curved Madagascar vanilla bean pods resting flat on the front walnut coaster */}
        <mesh position={[0.09, -0.202, 0.15]} rotation={[0, 0.52, 0]} geometry={vanillaPodGeo} material={mats.vanillaPod} castShadow />
        <mesh position={[0.16, -0.202, 0.07]} rotation={[0, 0.68, 0]} geometry={vanillaPodGeo} material={mats.vanillaPod} castShadow />
      </group>

      {/* 8: Baking Powder Ceramic Pinch Cellar & Brass Measuring Spoon */}
      <group ref={setRef(8)}>
        <mesh position={[0, -0.02, 0]} material={mats.walnutWood} castShadow>
          <cylinderGeometry args={[0.21, 0.22, 0.026, 28]} />
        </mesh>
        <mesh scale={[0.84, 1.04, 0.84]} geometry={dishGeo} material={mats.ceramic} castShadow receiveShadow />
        <mesh position={[0, 0.04, 0]} scale={[0.82, 0.92, 0.82]} geometry={heapGeo} material={mats.flour} />
        <group position={[0.09, 0.16, 0.03]} rotation={[0.18, -0.35, -0.28]}>
          <mesh scale={0.78} geometry={cupGeo} material={mats.brass} castShadow />
          <mesh position={[0.17, 0.028, 0]} rotation={[0, 0, Math.PI / 2 - 0.16]} material={mats.brass} castShadow>
            <cylinderGeometry args={[0.011, 0.015, 0.3, 12]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/** Instanced falling dust/crystal/chip shower active inside Stage 02/03/07/08 without allocation churn. */
export function BakeryParticleField({
  count = 64,
  color = '#f8f0e4',
  size = 0.038,
  getIntensity,
  mode = 'fall',
  seed = 7.1,
}: {
  count?: number
  color?: string
  size?: number
  getIntensity: () => number
  mode?: 'fall' | 'rise'
  seed?: number
}) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const particles = useMemo(() => {
    const rand = seededRandom(seed)
    return Array.from({ length: count }, () => ({
      x: (rand() - 0.5) * 1.65,
      z: (rand() - 0.5) * 1.4,
      phase: rand(),
      speed: 0.35 + rand() * 0.65,
      wobble: rand() * Math.PI * 2,
      scale: 0.55 + rand() * 0.9,
    }))
  }, [count, seed])

  const geo = useMemo(() => new THREE.SphereGeometry(size, 6, 5), [size])
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.82,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [color],
  )

  useEffect(() => {
    return () => {
      geo.dispose()
      mat.dispose()
    }
  }, [geo, mat])

  useFrame((state) => {
    const mesh = ref.current
    if (!mesh) return
    const intensity = getIntensity()
    mat.opacity = intensity * (mode === 'rise' ? 0.5 : 0.85)
    if (intensity <= 0.01) {
      mesh.visible = false
      return
    }
    mesh.visible = true
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const p = particles[i]
      const cycle = (p.phase + t * p.speed) % 1
      const y = mode === 'fall' ? 2.4 - cycle * 2.5 : -0.1 + cycle * 2.4
      const swirl = Math.sin(t * 1.6 + p.wobble) * 0.14
      dummy.position.set(p.x + swirl, y, p.z + Math.cos(t * 1.3 + p.wobble) * 0.1)
      dummy.rotation.set(t + p.wobble, t * 0.8, 0)
      const fade = Math.sin(cycle * Math.PI)
      dummy.scale.setScalar(p.scale * fade * intensity)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />
}
