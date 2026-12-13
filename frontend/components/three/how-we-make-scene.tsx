'use client'

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import SceneCanvas from './scene-canvas'
import { StudioLights } from './studio-lights'
import { Cookie } from './cookie'
import { ChocolateRibbon } from './chocolate-ribbon'
import { FloatingParticles } from './floating-particles'
import {
  BakeryOven,
  BakeryParticleField,
  BakingTray,
  CeramicPlatter,
  createDoughGeometry,
  IngredientSet,
  SpunBowl,
  StandMixer,
} from './how-we-make-props'
import {
  createChipGeometry,
  createChocolateChunkGeometry,
  createCookieChunkGeometries,
  createSaltFlakeGeometry,
  createTeardropGeometry,
} from './geometry'
import { getCookieMaps, getPowderMaps } from './textures'
import { cookies } from '@/lib/products'
import { easeInOut, easeOut, segment } from './noise'
import { useIsMobile } from '@/lib/use-media'

const BALL_ORIGINS: [number, number, number][] = [
  [-1.56, 0.22, 0.08],
  [-0.78, 0.27, -0.04],
  [0, 0.32, 0.14],
  [0.78, 0.27, -0.04],
  [1.56, 0.22, 0.08],
]

const TRAY_SPOTS: [number, number, number][] = [
  [-1.12, 0.22, -0.48],
  [0, 0.22, -0.48],
  [1.12, 0.22, -0.48],
  [-0.6, 0.22, 0.52],
  [0.6, 0.22, 0.52],
]

const PLATTER_SPOTS: { pos: [number, number, number]; rot: [number, number, number] }[] = [
  { pos: [-0.78, 0.18, 0.32], rot: [0.06, 0.4, -0.08] },
  { pos: [0.76, 0.18, 0.28], rot: [0.04, -0.5, 0.08] },
  { pos: [-0.46, 0.28, -0.44], rot: [-0.1, 1.2, 0.05] },
  { pos: [0.48, 0.29, -0.4], rot: [-0.08, -1.1, -0.06] },
  { pos: [0.02, 0.42, 0.04], rot: [0.02, 0.15, 0] },
]

const INGREDIENT_ANCHORS: [number, number, number][] = [
  [-1.56, 0.08, 0.1],
  [-1.4, 0.44, -0.74],
  [1.26, 0.04, 0.16],
  [-0.4, 0.52, -0.84],
  [0.02, 0.16, 0.06],
  [0.54, 0.5, -0.8],
  [1.46, 0.38, -0.58],
  [-0.68, -0.1, 0.72],
  [0.68, -0.1, 0.72],
]

const INGREDIENT_YAWS = [0.35, 0.24, -0.3, 0.15, -0.18, -0.25, -0.55, -0.35, -0.42]

type CameraKeyframe = { at: number; pos: [number, number, number]; look: [number, number, number]; fov: number }

const CAMERA_KEYS: CameraKeyframe[] = [
  { at: 0.0, pos: [0.05, 2.08, 6.2], look: [0.05, 0.04, 0], fov: 34 },
  { at: 0.1, pos: [0.6, 2.28, 5.05], look: [0, -0.35, 0], fov: 35 },
  { at: 0.2, pos: [2.7, 1.45, 5.95], look: [0, 0.06, -0.15], fov: 35 },
  { at: 0.3, pos: [0.1, 1.04, 5.65], look: [0, 0.08, 0], fov: 34 },
  { at: 0.4, pos: [0.45, 0.96, 3.35], look: [0, 0.2, 0.14], fov: 30 },
  { at: 0.5, pos: [1.5, 2.22, 5.6], look: [0, -0.18, 0], fov: 34 },
  { at: 0.6, pos: [2.15, 1.5, 7.9], look: [0, 0.22, -1.3], fov: 35 },
  { at: 0.7, pos: [1.05, 1.92, 6.25], look: [0, -0.06, 0.1], fov: 34 },
  { at: 0.8, pos: [0, 3.85, 4.1], look: [0, -0.35, 0], fov: 34 },
  { at: 0.9, pos: [0.18, 0.8, 5.05], look: [0, -0.14, 0], fov: 31 },
  { at: 1.0, pos: [-0.12, 0.78, 4.9], look: [0, -0.12, 0], fov: 31 },
]

function Choreography({ progress, isMobile }: { progress: MutableRefObject<number>; isMobile: boolean }) {
  const smoothP = useRef(0)
  const px = useRef(0)
  const py = useRef(0)

  // Group refs
  const ingredientsRoot = useRef<THREE.Group>(null)
  const ingredientItems = useRef<(THREE.Group | null)[]>([])
  const bowlGroup = useRef<THREE.Group>(null)
  const pourDropsRef = useRef<THREE.Group>(null)
  const creamStreamRef = useRef<THREE.Mesh>(null)
  const batterMesh = useRef<THREE.Mesh>(null)

  const mixerGroup = useRef<THREE.Group>(null)
  const beaterOrbitRef = useRef<THREE.Group>(null)
  const paddleSpinRef = useRef<THREE.Group>(null)
  const tiltHeadRef = useRef<THREE.Group>(null)

  const ballsGroup = useRef<THREE.Group>(null)
  const ballRefs = useRef<(THREE.Group | null)[]>([])
  const scoopRingRef = useRef<THREE.Mesh>(null)

  const chocMomentRef = useRef<THREE.Group>(null)
  const flyingChocRefs = useRef<(THREE.Mesh | null)[]>([])

  const trayGroup = useRef<THREE.Group>(null)
  const bakedFiveGroup = useRef<THREE.Group>(null)
  const bakedCookieRefs = useRef<(THREE.Group | null)[]>([])

  const ovenGroup = useRef<THREE.Group>(null)
  const ovenDoorRef = useRef<THREE.Group>(null)
  const coilMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const ovenGlowRef = useRef<THREE.PointLight | null>(null)

  const platterGroup = useRef<THREE.Group>(null)

  const finaleGroup = useRef<THREE.Group>(null)
  const heroCookieSpinRef = useRef<THREE.Group>(null)
  const finaleKeyLight = useRef<THREE.SpotLight>(null)

  // Shared geometries & materials (disposed on unmount)
  const doughGeo = useMemo(() => createDoughGeometry(0.42), [])
  const chipGeo = useMemo(() => createChipGeometry(), [])
  const chunkGeo = useMemo(() => createChocolateChunkGeometry(1.4), [])
  const saltGeo = useMemo(() => createSaltFlakeGeometry(), [])
  const dropGeo = useMemo(() => createTeardropGeometry(), [])

  const doughMaps = useMemo(() => getPowderMaps(), [])
  const bakedCookieMaps = useMemo(
    () => getCookieMaps(cookies[0].look.dough, cookies[0].look.edge, 2.4, false),
    [],
  )
  const sharedBakedChunks = useMemo(
    () => createCookieChunkGeometries(2.4, cookies[0].look.dough, cookies[0].look.edge, 'low'),
    [],
  )
  const bakedCookieMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: bakedCookieMaps.map,
        normalMap: bakedCookieMaps.normalMap,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: bakedCookieMaps.roughnessMap,
        roughness: 0.94,
        aoMap: bakedCookieMaps.aoMap,
        aoMapIntensity: 0.78,
        vertexColors: true,
        envMapIntensity: 0.85,
      }),
    [bakedCookieMaps],
  )

  const creamStreamGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 2.25, 0.15),
      new THREE.Vector3(0.28, 1.35, 0.08),
      new THREE.Vector3(0.08, 0.4, 0.04),
      new THREE.Vector3(0, -0.55, 0),
    ])
    return new THREE.TubeGeometry(curve, 36, 0.065, 10, false)
  }, [])

  const batterMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efe1ca',
        map: doughMaps.map,
        normalMap: doughMaps.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: doughMaps.roughnessMap,
        roughness: 0.72,
      }),
    [doughMaps],
  )
  const doughBallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#bc8856',
        map: doughMaps.map,
        normalMap: doughMaps.normalMap,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: doughMaps.roughnessMap,
        roughness: 0.84,
      }),
    [doughMaps],
  )
  const saltMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fffbf4',
        roughness: 0.25,
        clearcoat: 0.8,
      }),
    [],
  )
  const chocMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#200c05',
        roughness: 0.12,
        clearcoat: 0.92,
        clearcoatRoughness: 0.07,
        envMapIntensity: 1.55,
      }),
    [],
  )
  const creamMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f8edd8',
        roughness: 0.15,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      }),
    [],
  )
  const vanillaMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#73340f',
        roughness: 0.08,
        clearcoat: 1,
      }),
    [],
  )
  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d49653',
        metalness: 0.86,
        roughness: 0.22,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      doughGeo.dispose()
      chipGeo.dispose()
      chunkGeo.dispose()
      saltGeo.dispose()
      dropGeo.dispose()
      creamStreamGeo.dispose()
      sharedBakedChunks.forEach((chunk) => chunk.geometry.dispose())
      bakedCookieMat.dispose()
      batterMat.dispose()
      doughBallMat.dispose()
      saltMat.dispose()
      chocMat.dispose()
      creamMat.dispose()
      vanillaMat.dispose()
      brassMat.dispose()
    }
  }, [doughGeo, chipGeo, chunkGeo, saltGeo, dropGeo, creamStreamGeo, sharedBakedChunks, bakedCookieMat, batterMat, doughBallMat, saltMat, chocMat, creamMat, vanillaMat, brassMat])

  // Pre-allocated scratch math objects (zero allocations inside useFrame)
  const scratchPos = useMemo(() => new THREE.Vector3(), [])
  const scratchLook = useMemo(() => new THREE.Vector3(), [])
  const scratchLookB = useMemo(() => new THREE.Vector3(), [])
  const scratchColorA = useMemo(() => new THREE.Color('#efe1ca'), [])
  const scratchColorB = useMemo(() => new THREE.Color('#a46f40'), [])
  const scratchRawBall = useMemo(() => new THREE.Color('#bc8b5c'), [])
  const scratchBakedBall = useMemo(() => new THREE.Color('#864e27'), [])
  const heroSpinAccum = useRef(0)

  useFrame((state, delta) => {
    smoothP.current = THREE.MathUtils.damp(smoothP.current, progress.current, 6, delta)
    const p = smoothP.current
    const t = state.clock.elapsedTime
    const cam = state.camera as THREE.PerspectiveCamera

    px.current = isMobile ? 0 : THREE.MathUtils.damp(px.current, state.pointer.x, 3.2, delta)
    py.current = isMobile ? 0 : THREE.MathUtils.damp(py.current, state.pointer.y, 3.2, delta)

    const aspect = state.size.width / Math.max(1, state.size.height)
    const portraitFactor =
      aspect < 0.95
        ? Math.min(2.15, Math.pow(1.05 / Math.max(0.42, aspect), 0.72))
        : aspect < 1.35
          ? Math.min(1.28, 1.35 / Math.max(0.95, aspect))
          : 1.0

    // Smoothly interpolate camera across the 10-stage keyframe path
    let kIdx = 0
    for (let i = 0; i < CAMERA_KEYS.length - 1; i++) {
      if (p >= CAMERA_KEYS[i].at) kIdx = i
    }
    const k0 = CAMERA_KEYS[kIdx]
    const k1 = CAMERA_KEYS[Math.min(CAMERA_KEYS.length - 1, kIdx + 1)]
    const localT = k1.at > k0.at ? easeInOut(segment(p, k0.at, k1.at)) : 0

    scratchPos.set(
      THREE.MathUtils.lerp(k0.pos[0], k1.pos[0], localT),
      THREE.MathUtils.lerp(k0.pos[1], k1.pos[1], localT),
      THREE.MathUtils.lerp(k0.pos[2], k1.pos[2], localT),
    )
    scratchLook.set(k0.look[0], k0.look[1], k0.look[2])
    scratchLookB.set(k1.look[0], k1.look[1], k1.look[2])
    scratchLook.lerp(scratchLookB, localT)
    if (aspect < 0.95) {
      // Shift look target subtly downward on portrait screens so 3D scenes sit above mobile copy
      scratchLook.y -= 0.2
    }

    // Stage 01 steady studio drift & Stage 10 hero orbital camera sweep
    const stage1Drift = 1 - segment(p, 0.08, 0.14)
    const stage10Orbit = segment(p, 0.9, 1.0)
    cam.position.set(
      scratchPos.x * (aspect < 0.95 ? 0.78 : 1) +
        Math.sin(t * 0.28) * 0.09 * stage1Drift +
        Math.sin(t * 0.45) * 0.55 * stage10Orbit +
        px.current * 0.18,
      scratchPos.y + Math.cos(t * 0.4) * 0.07 * stage10Orbit + py.current * 0.12,
      scratchPos.z * portraitFactor,
    )
    const targetFov = THREE.MathUtils.lerp(k0.fov, k1.fov, localT)
    if (Math.abs(cam.fov - targetFov) > 0.05) {
      cam.fov = targetFov
      cam.updateProjectionMatrix()
    }
    cam.lookAt(scratchLook)

    // --- STAGE 01: Steady Upright Gourmet Ingredients -> Gentle Converge into Bowl ---
    const s1FadeOut = segment(p, 0.095, 0.145)
    const pullIn = easeInOut(segment(p, 0.045, 0.115))
    if (ingredientsRoot.current) {
      ingredientsRoot.current.visible = p < 0.16
      for (let i = 0; i < 9; i++) {
        const g = ingredientItems.current[i]
        if (!g) continue
        const stagger = easeOut(segment(p, i * 0.003, i * 0.003 + 0.025))
        const a = INGREDIENT_ANCHORS[i]
        const theta = pullIn * Math.PI * 0.65
        const rx = THREE.MathUtils.lerp(a[0], 0, pullIn)
        const rz = THREE.MathUtils.lerp(a[2], 0, pullIn)
        const rotX = rx * Math.cos(theta) - rz * Math.sin(theta)
        const rotZ = rx * Math.sin(theta) + rz * Math.cos(theta)
        const breathY = Math.sin(t * 0.75 + i * 0.9) * 0.018 * (1 - pullIn)
        const y = THREE.MathUtils.lerp(a[1] + breathY, -0.65, pullIn)
        g.position.set(rotX, y, rotZ)
        const idlePitch = 0.08 + Math.cos(t * 0.55 + i) * 0.02 * (1 - pullIn)
        const idleYaw = INGREDIENT_YAWS[i] + Math.sin(t * 0.45 + i * 0.85) * 0.05 * (1 - pullIn)
        g.rotation.set(idlePitch + pullIn * 0.65, idleYaw + pullIn * 0.8, Math.sin(t * 0.4 + i) * 0.015 * (1 - pullIn))
        g.scale.setScalar((0.94 + stagger * 0.08) * (1 - s1FadeOut))
      }
    }

    // --- BOWL (Stages 01 exit -> 04 exit) ---
    const bowlEnter = easeOut(segment(p, 0.05, 0.11))
    const bowlExit = easeInOut(segment(p, 0.295, 0.345))
    if (bowlGroup.current) {
      bowlGroup.current.visible = p > 0.04 && p < 0.36
      const bowlScale = bowlEnter * (1 - bowlExit * 0.9)
      bowlGroup.current.position.set(0, -1.15 - (1 - bowlEnter) * 1.5 - bowlExit * 2.2, 0)
      bowlGroup.current.scale.setScalar(Math.max(0.001, bowlScale))
    }

    // --- STAGE 02: Pouring Cream Stream & Falling Cubes/Drops ---
    const s2Active = segment(p, 0.095, 0.195)
    if (creamStreamRef.current) {
      const pourIn = easeOut(segment(p, 0.115, 0.15))
      const pourDone = segment(p, 0.165, 0.19)
      const streamVis = pourIn * (1 - pourDone)
      creamStreamRef.current.visible = streamVis > 0.01
      creamStreamRef.current.scale.set(streamVis, 1, streamVis)
      creamStreamRef.current.rotation.y = Math.sin(t * 3.5) * 0.12
    }
    if (pourDropsRef.current) {
      pourDropsRef.current.visible = s2Active > 0 && p < 0.2
      pourDropsRef.current.children.forEach((child, idx) => {
        const dropProgress = easeInOut(segment(p, 0.105 + idx * 0.014, 0.155 + idx * 0.014))
        child.position.set(
          (idx - 1.5) * 0.32,
          THREE.MathUtils.lerp(2.3, -0.7, dropProgress),
          Math.sin(idx * 1.7) * 0.25,
        )
        child.rotation.set(dropProgress * 3, dropProgress * 2, idx)
        const s = dropProgress > 0.01 && dropProgress < 0.98 ? 1 : 0.001
        child.scale.setScalar(s)
      })
    }

    // --- BATTER -> DOUGH MORPH (Stages 02 -> 04) ---
    if (batterMesh.current) {
      const fill = easeOut(segment(p, 0.105, 0.195))
      const mixBlend = easeInOut(segment(p, 0.21, 0.285))
      const riseOut = easeInOut(segment(p, 0.295, 0.33))
      batterMat.color.lerpColors(scratchColorA, scratchColorB, mixBlend)
      batterMat.roughness = THREE.MathUtils.lerp(0.62, 0.82, mixBlend)
      batterMesh.current.position.y = -0.82 + fill * 0.32 + riseOut * 0.85
      batterMesh.current.scale.set(1.22 - riseOut * 0.65, 0.25 + fill * 0.32 + riseOut * 0.45, 1.22 - riseOut * 0.65)
      batterMesh.current.rotation.y = mixBlend * Math.PI * 10
    }

    // --- STAGE 03: Stand Mixer Docking & Planetary Spin ---
    const mixerIn = easeOut(segment(p, 0.18, 0.22))
    const mixerOut = easeInOut(segment(p, 0.272, 0.308))
    if (mixerGroup.current) {
      mixerGroup.current.visible = p > 0.175 && p < 0.312
      mixerGroup.current.position.set(0, -1.2 + (1 - mixerIn) * 1.6 + mixerOut * 2.2, -mixerOut * 2.8)
      mixerGroup.current.scale.setScalar(Math.max(0.001, mixerIn * (1 - mixerOut)))
    }
    if (tiltHeadRef.current) {
      const tiltLock = easeInOut(segment(p, 0.195, 0.215))
      const tiltRelease = easeInOut(segment(p, 0.275, 0.295))
      tiltHeadRef.current.rotation.x = -0.35 * (1 - tiltLock) - 0.38 * tiltRelease
    }
    if (beaterOrbitRef.current && paddleSpinRef.current) {
      const mixSpin = easeInOut(segment(p, 0.21, 0.28)) * Math.PI * 14
      beaterOrbitRef.current.rotation.y = mixSpin
      paddleSpinRef.current.rotation.y = -mixSpin * 2.1
    }

    // --- STAGE 04 -> 07: Sculpted Dough Balls / Baked Transition ---
    const bakeToast = easeInOut(segment(p, 0.64, 0.69))
    doughBallMat.color.lerpColors(scratchRawBall, scratchBakedBall, bakeToast)
    doughBallMat.roughness = THREE.MathUtils.lerp(0.84, 0.92, bakeToast)

    if (ballsGroup.current) {
      // Visible from Stage 04 through Oven Stage 07, then seamlessly replaced by real Cookie meshes in Stage 08!
      ballsGroup.current.visible = p > 0.295 && p < 0.725
      if (scoopRingRef.current) {
        const scoopSweep = segment(p, 0.305, 0.365)
        scoopRingRef.current.visible = scoopSweep > 0 && scoopSweep < 1
        scoopRingRef.current.position.set(-2.2 + scoopSweep * 4.4, 0.75 + Math.sin(scoopSweep * Math.PI) * 0.3, 0.2)
        scoopRingRef.current.rotation.z = -scoopSweep * Math.PI * 2
      }

      const portionPhase = easeInOut(segment(p, 0.31, 0.385))
      const trayMove = easeInOut(segment(p, 0.5, 0.56))
      const ovenSlideIn = easeInOut(segment(p, 0.615, 0.648))
      const trayY = THREE.MathUtils.lerp(0, -0.32, trayMove) - ovenSlideIn * 0.05
      const trayZ = -ovenSlideIn * 2.05
      const inOvenFit = 1 - ovenSlideIn * 0.14

      for (let i = 0; i < 5; i++) {
        const b = ballRefs.current[i]
        if (!b) continue
        const staggeredPortion = easeOut(segment(p, 0.305 + i * 0.014, 0.35 + i * 0.014))
        const staggeredTray = easeInOut(segment(p, 0.505 + i * 0.012, 0.555 + i * 0.012))

        // Focus center ball during Chocolate Moment (Stage 05)
        const s5PullSide = segment(p, 0.385, 0.415) * (1 - segment(p, 0.485, 0.515))
        const sideOffsetX = i === 2 ? 0 : (i < 2 ? -2.2 : 2.2) * s5PullSide

        const origin = BALL_ORIGINS[i]
        const dest = TRAY_SPOTS[i]
        const bx = (THREE.MathUtils.lerp(origin[0] * portionPhase, dest[0], staggeredTray) + sideOffsetX) * inOvenFit
        const arcHop = Math.sin(staggeredTray * Math.PI) * 0.68
        const by =
          THREE.MathUtils.lerp(origin[1], dest[1], staggeredTray) +
          arcHop +
          trayY +
          (i === 2 ? Math.sin(t * 1.4) * 0.025 * s5PullSide : 0)
        const bz = THREE.MathUtils.lerp(origin[2] * portionPhase, dest[2], staggeredTray) * inOvenFit + trayZ

        b.position.set(bx, by, bz)
        const spreadXZ = (1 + bakeToast * 0.28) * inOvenFit
        const flattenY = (1 - bakeToast * 0.36) * inOvenFit
        const baseScale = staggeredPortion * (i === 2 ? 1 + s5PullSide * 0.25 : 1 - s5PullSide * 0.35)
        b.scale.set(Math.max(0.001, baseScale * spreadXZ), Math.max(0.001, baseScale * flattenY), Math.max(0.001, baseScale * spreadXZ))
        b.rotation.set(0, portionPhase * i * 0.6, 0)
      }
    }

    // --- STAGE 05: Glossy Chocolate Ribbon & Embedding Chips ---
    const s5On = segment(p, 0.385, 0.495)
    if (chocMomentRef.current) {
      chocMomentRef.current.visible = p > 0.38 && p < 0.52
      const fadeS5 = 1 - segment(p, 0.485, 0.515)
      chocMomentRef.current.position.set(0, 0.42, 0.2)
      chocMomentRef.current.scale.setScalar(Math.max(0.001, easeOut(s5On * 3) * fadeS5))
      flyingChocRefs.current.forEach((chip, i) => {
        if (!chip) return
        const embed = easeInOut(segment(p, 0.415 + i * 0.01, 0.475 + i * 0.01))
        const ang = (i / 6) * Math.PI * 2 + 0.4
        const rStart = 1.6
        const rEnd = i === 0 ? 0.02 : 0.26
        const r = THREE.MathUtils.lerp(rStart, rEnd, embed)
        const y = THREE.MathUtils.lerp(1.35, 0.14, embed) + Math.sin(embed * Math.PI) * 0.26
        chip.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r)
        chip.rotation.set((1 - embed) * 3.2, ang, (1 - embed) * 1.5)
        chip.scale.setScalar(i % 2 === 0 ? 2.2 : 2.3)
      })
    }

    // --- STAGE 06 -> 08: Dark Anodized Baking Tray ---
    const trayEnter = easeOut(segment(p, 0.495, 0.535))
    const ovenIn = easeInOut(segment(p, 0.615, 0.648))
    const ovenOut = easeInOut(segment(p, 0.72, 0.76))
    const trayExit = easeInOut(segment(p, 0.805, 0.86))
    const trayZ = THREE.MathUtils.lerp(0, -2.05, ovenIn) + ovenOut * 2.2
    const trayPosY = -0.32 - (1 - trayEnter) * 1.8 - ovenIn * 0.05 + ovenOut * 0.05 - trayExit * 2.5
    const trayInOvenFit = 1 - Math.max(0, ovenIn - ovenOut) * 0.14
    if (trayGroup.current) {
      trayGroup.current.visible = p > 0.49 && p < 0.865
      trayGroup.current.position.set(0, trayPosY, trayZ)
      trayGroup.current.scale.setScalar(Math.max(0.001, trayEnter * (1 - trayExit * 0.8) * trayInOvenFit))
    }

    // --- STAGE 07 -> 08: Commercial Stone Bakery Oven ---
    const ovenAppear = easeOut(segment(p, 0.575, 0.615))
    const ovenLeave = easeInOut(segment(p, 0.775, 0.825))
    if (ovenGroup.current) {
      ovenGroup.current.visible = p > 0.57 && p < 0.835
      ovenGroup.current.position.set(0, -0.05 + ovenLeave * 1.8, -2.05 - (1 - ovenAppear) * 3.5 - ovenLeave * 3.5)
      ovenGroup.current.scale.setScalar(Math.max(0.001, 0.92 * ovenAppear * (1 - ovenLeave * 0.6)))
    }
    if (ovenDoorRef.current) {
      const open1 = easeInOut(segment(p, 0.59, 0.615))
      const shut1 = easeInOut(segment(p, 0.635, 0.655))
      const open2 = easeInOut(segment(p, 0.702, 0.73))
      const doorAngle = (open1 * (1 - shut1) + open2) * 1.46
      ovenDoorRef.current.rotation.x = doorAngle
    }
    if (coilMatRef.current) {
      const heatPulse = easeInOut(segment(p, 0.645, 0.695)) * (1 - segment(p, 0.74, 0.79))
      coilMatRef.current.emissiveIntensity = 0.45 + heatPulse * 3.4
    }
    if (ovenGlowRef.current) {
      const glow = easeInOut(segment(p, 0.645, 0.695)) * (1 - segment(p, 0.76, 0.82))
      ovenGlowRef.current.intensity = 1.4 + glow * 6.8
    }

    // --- STAGE 09 -> 10: Matte Ceramic Platter & Unified 5-Cookie Continuity Rig ---
    const platterEnter = easeOut(segment(p, 0.785, 0.83))
    const platterExit = easeInOut(segment(p, 0.905, 0.955))
    const platterY = -0.55 - (1 - platterEnter) * 1.8 - platterExit * 3.4
    const platterScale = Math.max(0.001, platterEnter * (1 - platterExit * 0.6))
    const platterSpin = segment(p, 0.84, 0.91) * 0.85

    if (platterGroup.current) {
      platterGroup.current.visible = p > 0.78 && p < 0.975
      platterGroup.current.position.set(0, platterY, 0)
      platterGroup.current.rotation.y = platterSpin
      platterGroup.current.scale.setScalar(platterScale)
    }

    if (bakedFiveGroup.current) {
      bakedFiveGroup.current.visible = p >= 0.715 && p < 0.975
      for (let i = 0; i < 5; i++) {
        const cRef = bakedCookieRefs.current[i]
        if (!cRef) continue
        // Center hero cookie (#4) hands off smoothly to Stage 10 high-detail Hero Cookie at p >= 0.905
        if (i === 4 && p >= 0.905) {
          cRef.visible = false
          continue
        }
        cRef.visible = true
        const src = TRAY_SPOTS[i]
        const dst = PLATTER_SPOTS[i]
        const jump = easeInOut(segment(p, 0.79 + i * 0.012, 0.848 + i * 0.012))

        // Start on moving tray coordinates, hop cleanly onto rotating platter coordinates
        const startX = src[0] * trayInOvenFit
        const startY = src[1] + trayPosY - 0.04
        const startZ = src[2] * trayInOvenFit + trayZ

        const cosS = Math.cos(platterSpin)
        const sinS = Math.sin(platterSpin)
        const endX = (dst.pos[0] * cosS - dst.pos[2] * sinS) * platterScale
        const endZ = (dst.pos[0] * sinS + dst.pos[2] * cosS) * platterScale
        const endY = platterY + dst.pos[1] * platterScale

        const arcHop = Math.sin(jump * Math.PI) * 0.78
        cRef.position.set(
          THREE.MathUtils.lerp(startX, endX, jump),
          THREE.MathUtils.lerp(startY, endY, jump) + arcHop,
          THREE.MathUtils.lerp(startZ, endZ, jump),
        )
        cRef.rotation.set(
          dst.rot[0] * jump,
          dst.rot[1] * jump + platterSpin * jump,
          dst.rot[2] * jump,
        )
        cRef.scale.setScalar(THREE.MathUtils.lerp(0.44 * trayInOvenFit, 0.45 * platterScale, jump))
      }
    }

    // --- STAGE 10: GRAND FINALE HERO COOKIE (Slow-motion 360° Luxury Commercial) ---
    const heroReveal = easeOut(segment(p, 0.905, 0.955))
    if (finaleGroup.current) {
      finaleGroup.current.visible = p >= 0.902
      const targetHeroY = aspect < 0.85 ? 0.06 : -0.02
      const targetHeroScale = aspect < 0.72 ? 0.8 : isMobile ? 0.85 : 0.94
      finaleGroup.current.position.set(0, THREE.MathUtils.lerp(-0.12, targetHeroY, heroReveal), 0)
      const heroScale = THREE.MathUtils.lerp(0.45, targetHeroScale, heroReveal)
      finaleGroup.current.scale.setScalar(heroScale)
    }
    if (heroCookieSpinRef.current && p >= 0.902) {
      heroSpinAccum.current += delta * 0.38
      heroCookieSpinRef.current.rotation.set(
        0.38 - py.current * 0.14 + Math.sin(t * 0.55) * 0.05,
        heroSpinAccum.current + segment(p, 0.905, 1.0) * Math.PI * 1.6 + px.current * 0.35,
        Math.sin(t * 0.4) * 0.04,
      )
    }
    if (finaleKeyLight.current) {
      finaleKeyLight.current.intensity = heroReveal * 42
    }
  })

  return (
    <>
      <StudioLights intensity={1.08} />
      {/* Dedicated warm hero commercial kicker intensifying at finale */}
      <spotLight
        ref={finaleKeyLight}
        position={[2.5, 4.2, 4.5]}
        angle={0.48}
        penumbra={0.85}
        intensity={0}
        color="#ffe2b8"
        distance={14}
        decay={2}
      />

      {/* STAGE 01: Nine Raw 100%-Eggless Ingredients */}
      <group ref={ingredientsRoot}>
        <IngredientSet itemRefs={ingredientItems} />
      </group>

      {/* STAGES 01 -> 04: Spun Mixing Bowl + Cream Ribbon + Falling Solids + Morphing Dough */}
      <group ref={bowlGroup} visible={false}>
        <SpunBowl radius={1.68} height={1.12} />
        <mesh ref={batterMesh} position={[0, -0.75, 0]} material={batterMat} receiveShadow castShadow>
          <sphereGeometry args={[0.92, 32, 20]} />
        </mesh>
        <mesh ref={creamStreamRef} geometry={creamStreamGeo} material={creamMat} />
        <group ref={pourDropsRef}>
          <mesh material={creamMat} castShadow>
            <boxGeometry args={[0.38, 0.22, 0.28]} />
          </mesh>
          <mesh material={brassMat} castShadow>
            <boxGeometry args={[0.3, 0.24, 0.26]} />
          </mesh>
          <mesh scale={1.15} geometry={dropGeo} material={vanillaMat} />
          <mesh scale={1.35} geometry={dropGeo} material={creamMat} />
        </group>

        {/* Stage 02 Flour Dust & Sugar Shower */}
        <BakeryParticleField
          count={60}
          color="#faf1e3"
          size={0.036}
          mode="fall"
          seed={2.1}
          getIntensity={() => segment(smoothP.current, 0.09, 0.145) * (1 - segment(smoothP.current, 0.155, 0.19))}
        />
        <BakeryParticleField
          count={48}
          color="#d4934f"
          size={0.03}
          mode="fall"
          seed={4.8}
          getIntensity={() => segment(smoothP.current, 0.105, 0.15) * (1 - segment(smoothP.current, 0.16, 0.19))}
        />
        {/* Stage 03 Falling Dark Chocolate Chips into Dough */}
        <BakeryParticleField
          count={42}
          color="#200c05"
          size={0.05}
          mode="fall"
          seed={9.3}
          getIntensity={() => segment(smoothP.current, 0.235, 0.265) * (1 - segment(smoothP.current, 0.272, 0.295))}
        />
      </group>

      {/* STAGE 03: Luxury Espresso & Brass Stand Mixer */}
      <group ref={mixerGroup} visible={false}>
        <StandMixer beaterOrbitRef={beaterOrbitRef} paddleSpinRef={paddleSpinRef} tiltHeadRef={tiltHeadRef} />
      </group>

      {/* STAGES 04 -> 07: Sculpted Dough Balls (Morphing & Baking) */}
      <group ref={ballsGroup} visible={false}>
        <mesh ref={scoopRingRef} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
          <torusGeometry args={[0.42, 0.035, 14, 32]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <group
            key={i}
            ref={(el) => {
              ballRefs.current[i] = el
            }}
          >
            <mesh geometry={doughGeo} material={doughBallMat} castShadow receiveShadow />
            <mesh position={[0.13, 0.25, 0.08]} rotation={[0.28, 0.4, -0.2]} scale={1.15} geometry={chipGeo} material={chocMat} />
            <mesh position={[-0.17, 0.23, -0.08]} rotation={[-0.25, 1.1, 0.22]} scale={1.4} geometry={chunkGeo} material={chocMat} />
            <mesh position={[0.04, 0.27, -0.18]} rotation={[-0.3, 0.2, 0.1]} scale={1.1} geometry={chipGeo} material={chocMat} />
            <mesh position={[-0.08, 0.24, 0.18]} rotation={[0.35, -0.7, 0.18]} scale={1.25} geometry={chunkGeo} material={chocMat} />
            <mesh position={[0.2, 0.2, -0.14]} rotation={[-0.2, 2.2, -0.3]} scale={1.05} geometry={chipGeo} material={chocMat} />
            <mesh position={[0.02, 0.31, 0.01]} rotation={[0.1, 0.6, -0.1]} scale={1.1} geometry={saltGeo} material={saltMat} />
          </group>
        ))}
      </group>

      {/* STAGE 05: Close-up Flowing Chocolate Ribbon & Embedding Chunks */}
      <group ref={chocMomentRef} visible={false}>
        <ChocolateRibbon
          radius={0.78}
          height={1.3}
          thickness={0.05}
          drops
          getProgress={() => segment(smoothP.current, 0.39, 0.495)}
        />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              flyingChocRefs.current[i] = el
            }}
            geometry={i % 2 === 0 ? chunkGeo : chipGeo}
            material={chocMat}
            castShadow
          />
        ))}
      </group>

      {/* STAGES 06 -> 08: Baking Tray + Parchment + Oven Heat & Fresh Steam */}
      <group ref={trayGroup} visible={false}>
        <BakingTray parchmentScale={1} />
        <BakeryParticleField
          count={38}
          color="#fff4e4"
          size={0.045}
          mode="rise"
          seed={12.4}
          getIntensity={() => segment(smoothP.current, 0.72, 0.75) * (1 - segment(smoothP.current, 0.79, 0.825))}
        />
      </group>

      {/* Unified 5 Baked Cookie Meshes (sharing one baked geometry template for instant page load) */}
      <group ref={bakedFiveGroup} visible={false}>
        {TRAY_SPOTS.map((_, i) => (
          <group
            key={i}
            ref={(el) => {
              bakedCookieRefs.current[i] = el
            }}
          >
            <group rotation={[0, i * 1.25, 0]}>
              {sharedBakedChunks.map((chunk, ci) => (
                <mesh key={ci} geometry={chunk.geometry} material={bakedCookieMat} castShadow receiveShadow />
              ))}
              <mesh position={[0.18, 0.25, 0.14]} rotation={[0.15, 0.4, -0.1]} scale={1.3} geometry={chipGeo} material={chocMat} />
              <mesh position={[-0.22, 0.23, -0.18]} rotation={[-0.2, 1.1, 0.15]} scale={1.45} geometry={chunkGeo} material={chocMat} />
              <mesh position={[-0.12, 0.24, 0.28]} rotation={[0.25, -0.6, 0.12]} scale={1.2} geometry={chipGeo} material={chocMat} />
              <mesh position={[0.28, 0.21, -0.22]} rotation={[-0.15, 2.0, -0.2]} scale={1.35} geometry={chunkGeo} material={chocMat} />
              <mesh position={[0.02, 0.29, -0.02]} rotation={[0.05, 0.7, -0.08]} scale={1.1} geometry={saltGeo} material={saltMat} />
            </group>
          </group>
        ))}
      </group>

      {/* STAGES 07 -> 08: Commercial Stone Bakery Oven + Radiant Heat Sparks */}
      <group ref={ovenGroup} visible={false}>
        <BakeryOven doorRef={ovenDoorRef} coilMatRef={coilMatRef} glowLightRef={ovenGlowRef} />
        <BakeryParticleField
          count={52}
          color="#ffa547"
          size={0.032}
          mode="rise"
          seed={19.7}
          getIntensity={() => segment(smoothP.current, 0.64, 0.675) * (1 - segment(smoothP.current, 0.72, 0.76))}
        />
      </group>

      {/* STAGES 09 -> 10: Ceramic Platter */}
      <group ref={platterGroup} visible={false}>
        <CeramicPlatter />
      </group>

      {/* STAGE 10: GRAND FINALE 360° HERO COOKIE COMMERCIAL */}
      <group ref={finaleGroup} visible={false}>
        <group ref={heroCookieSpinRef}>
          <Cookie look={cookies[0].look} seed={2.4} detail={isMobile ? 'low' : 'high'} />
        </group>
        <ChocolateRibbon
          radius={1.68}
          height={0.95}
          thickness={0.036}
          drops
          getProgress={() => segment(smoothP.current, 0.92, 0.99)}
        />
        <FloatingParticles
          chips={isMobile ? 10 : 18}
          crumbs={isMobile ? 16 : 28}
          spread={[7, 5, 3.5]}
          chipColor="#200d06"
          crumbColor="#d19457"
          seed={24.5}
        />
      </group>
    </>
  )
}

export default function HowWeMakeScene({
  progress,
  className,
}: {
  progress: MutableRefObject<number>
  className?: string
}) {
  const isMobile = useIsMobile()
  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0.05, 2.08, 6.2], fov: 34 }}
      priority
      globalPointer
      fallbackImage="/images/baker-hands.png"
      fallbackAlt="How The Kukki Atlas handcrafts 100% eggless cookies from raw ingredients to oven-warm perfection"
      label="Interactive 3D animation of the 10-stage cookie baking journey"
    >
      <Choreography progress={progress} isMobile={isMobile} />
    </SceneCanvas>
  )
}
