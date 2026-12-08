import * as THREE from 'three'
import { clamp01, fbm, fbm2, noise3, seededRandom, smoothstep, voronoi2 } from './noise'

export const COOKIE_SEAMS = [0.25, 2.35, 4.48]

/** Deterministic jagged radial seam angle shared between neighboring cookie chunks. */
export function cookieSeamAngle(seamIdx: number, rNorm: number, seed: number) {
  const base = COOKIE_SEAMS[seamIdx % COOKIE_SEAMS.length]
  const wobble =
    (fbm(Math.cos(base) * 2.2 + rNorm * 4.2, seed + seamIdx * 7.3, Math.sin(base) * 2.2 + rNorm * 3.1, 3) - 0.5) * 0.34
  return base + wobble * smoothstep(0.04, 0.38, rNorm)
}

function wrapAngleDiff(a: number, b: number) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b))
}

export function pieceForCookiePoint(x: number, z: number, seed: number) {
  const rNorm = Math.min(1, Math.hypot(x, z) / 1.05)
  const angle = Math.atan2(z, x)
  for (let i = 0; i < COOKIE_SEAMS.length; i++) {
    const start = cookieSeamAngle(i, rNorm, seed)
    const end = cookieSeamAngle((i + 1) % COOKIE_SEAMS.length, rNorm, seed)
    const span = ((end - start) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
    const rel = ((angle - start) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
    if (rel <= span) return i
  }
  return 0
}

/** Maps a unit sphere point to an organic, craggy, thick-baked artisanal cookie surface. */
export function shapeCookieVertex(x: number, y: number, z: number, seed: number, out: THREE.Vector3) {
  const angle = Math.atan2(z, x)
  const scallop = Math.sin(angle * 7 + seed * 2) * 0.028 + Math.cos(angle * 11 - seed) * 0.018
  const wobble = 1 + (fbm(x * 1.8 + seed, 0.4, z * 1.8 + seed, 4) - 0.5) * 0.16 + scallop
  const radius = 1.08
  const X = x * wobble * radius
  const Z = z * wobble * radius

  let Y: number
  if (y >= 0) {
    const dome = Math.pow(y, 0.62) * 0.27
    const r = Math.hypot(x, z)
    // Radial bake creases + puffed dough lobes
    const lobe = (fbm(x * 3.1 + seed, z * 3.1, seed * 0.7, 4) - 0.5) * 0.115 * (0.35 + y)
    const vor = voronoi2(x * 3.8 + seed * 0.7, z * 3.8 - seed * 0.4, 0.92)
    const fissure = -(1 - smoothstep(0.02, 0.15, vor.edge)) * 0.052 * smoothstep(0.08, 0.75, y)
    const ringFold = Math.sin(r * 16 + fbm(x * 4, z * 4, seed, 2) * 3.5) * 0.012 * (1 - y * 0.6)
    const grain = (noise3(x * 26, z * 26, seed) - 0.5) * 0.011
    Y = dome + lobe + fissure + ringFold + grain
  } else {
    // Slightly textured pan-baked base
    const baseRough = (noise3(x * 14, z * 14, seed) - 0.5) * 0.008
    Y = -Math.pow(-y, 0.34) * 0.095 + baseRough
  }
  out.set(X, Y, Z)
  return out
}

function cookieInteriorPoint(
  seamIdx: number,
  rFrac: number,
  tHeight: number,
  seed: number,
  out: THREE.Vector3,
) {
  const theta = cookieSeamAngle(seamIdx, rFrac, seed)
  const ux = Math.cos(theta) * rFrac
  const uz = Math.sin(theta) * rFrac
  const uy = Math.sqrt(Math.max(0, 1 - rFrac * rFrac))

  const top = new THREE.Vector3()
  const bot = new THREE.Vector3()
  shapeCookieVertex(ux, uy, uz, seed, top)
  shapeCookieVertex(ux, -uy, uz, seed, bot)

  out.lerpVectors(bot, top, tHeight)

  // Shared 3D crumbly fracture relief strictly interior to the cut (0 at top/bottom/perimeter edges)
  const edgeFade = Math.sin(tHeight * Math.PI) * smoothstep(0.02, 0.25, rFrac) * smoothstep(1.0, 0.88, rFrac)
  const crumbOffset = (fbm(rFrac * 8 + seamIdx * 3.1, tHeight * 6.5, seed * 1.4, 3) - 0.5) * 0.055 * edgeFade
  const tx = -Math.sin(theta)
  const tz = Math.cos(theta)
  out.x += tx * crumbOffset
  out.z += tz * crumbOffset
  return out
}

export function createCookieChunkGeometries(seed: number, _dough: string, _edge: string, detail: 'high' | 'low') {
  const NR_TOP = detail === 'high' ? 20 : 14
  const NR_BOT = detail === 'high' ? 10 : 7
  const NR = NR_TOP + NR_BOT
  const NU = detail === 'high' ? 28 : 18
  const NW_T = detail === 'high' ? 7 : 5
  const NW_R = detail === 'high' ? 18 : 12

  // Neutral white-to-toasted-amber shading multipliers (true dough color comes from PBR albedo map)
  const peakShade = new THREE.Color('#ffffff')
  const baseShade = new THREE.Color('#f7efe6')
  const toastEdgeShade = new THREE.Color('#b6845a')
  const crackShade = new THREE.Color('#7a5338')
  const interiorEdgeShade = new THREE.Color('#c89c72')
  const interiorCenterShade = new THREE.Color('#fff4e4')

  const v = new THREE.Vector3()
  const c = new THREE.Color()

  return COOKIE_SEAMS.map((_, chunkIdx) => {
    const startSeam = chunkIdx
    const endSeam = (chunkIdx + 1) % COOKIE_SEAMS.length

    const positions: number[] = []
    const colors: number[] = []
    const uvs: number[] = []
    const outerIndices: number[] = []
    const innerIndices: number[] = []

    const pushVertex = (p: THREE.Vector3, col: THREE.Color, u: number, vCoord: number) => {
      const idx = positions.length / 3
      positions.push(p.x, p.y, p.z)
      colors.push(col.r, col.g, col.b)
      uvs.push(u, vCoord)
      return idx
    }

    // --- 1. Outer baked shell (top dome -> golden rim -> pan-baked bottom) ---
    const shellGrid: number[][] = []
    for (let ir = 0; ir <= NR; ir++) {
      const row: number[] = []
      const phi =
        ir <= NR_TOP
          ? (ir / NR_TOP) * (Math.PI / 2)
          : (Math.PI / 2) + ((ir - NR_TOP) / NR_BOT) * (Math.PI / 2)
      const rNorm = Math.sin(phi)
      const uy = Math.cos(phi)

      const tStart = cookieSeamAngle(startSeam, rNorm, seed)
      let tEnd = cookieSeamAngle(endSeam, rNorm, seed)
      if (tEnd <= tStart) tEnd += Math.PI * 2
      if (tEnd - tStart < 0.2) tEnd += Math.PI * 2

      for (let iu = 0; iu <= NU; iu++) {
        const uFrac = iu / NU
        const theta = tStart + (tEnd - tStart) * uFrac
        const ux = Math.cos(theta) * rNorm
        const uz = Math.sin(theta) * rNorm
        shapeCookieVertex(ux, uy, uz, seed, v)

        // Normalized caramelized baking gradient + fissure darkening (preserves PBR albedo hue)
        const rim = 1 - Math.min(1, Math.abs(uy) * 2.15)
        const n = fbm(ux * 4 + seed, uy * 4, uz * 4, 3)
        const vor = voronoi2(ux * 3.8 + seed * 0.7, uz * 3.8 - seed * 0.4, 0.92)
        const crackDark = uy > 0 ? (1 - smoothstep(0.02, 0.14, vor.edge)) * 0.45 : 0
        c.copy(peakShade).lerp(baseShade, 0.45 + n * 0.45)
        c.lerp(toastEdgeShade, clamp01(rim * 0.72 + (uy < 0 ? 0.35 : 0) + (n - 0.5) * 0.2))
        if (crackDark > 0) c.lerp(crackShade, crackDark)

        row.push(pushVertex(v, c, v.x * 0.44 + 0.5, v.z * 0.44 + 0.5))
      }
      shellGrid.push(row)
    }

    for (let ir = 0; ir < NR; ir++) {
      for (let iu = 0; iu < NU; iu++) {
        const a = shellGrid[ir][iu]
        const b = shellGrid[ir][iu + 1]
        const cIdx = shellGrid[ir + 1][iu]
        const d = shellGrid[ir + 1][iu + 1]
        // Positive outward winding: P_theta x P_phi points outward
        outerIndices.push(a, b, cIdx)
        outerIndices.push(b, d, cIdx)
      }
    }

    // --- 2. Two jagged interior cross-section fracture walls ---
    const addCutWall = (seamIdx: number, isEndWall: boolean) => {
      const wallGrid: number[][] = []
      for (let ir = 0; ir <= NW_R; ir++) {
        const rFrac = ir / NW_R
        const colList: number[] = []
        for (let it = 0; it <= NW_T; it++) {
          const tHeight = it / NW_T
          cookieInteriorPoint(seamIdx, rFrac, tHeight, seed, v)

          // Warm toasted rim transitioning to soft moist interior crumb shading
          const innerMask = Math.sin(tHeight * Math.PI) * smoothstep(0.0, 0.25, 1 - rFrac)
          c.copy(interiorEdgeShade).lerp(interiorCenterShade, 0.25 + innerMask * 0.75)
          colList.push(pushVertex(v, c, rFrac * 0.95, tHeight * 0.45))
        }
        wallGrid.push(colList)
      }

      for (let ir = 0; ir < NW_R; ir++) {
        for (let it = 0; it < NW_T; it++) {
          const a = wallGrid[ir][it]
          const b = wallGrid[ir + 1][it]
          const cIdx = wallGrid[ir][it + 1]
          const d = wallGrid[ir + 1][it + 1]
          if (isEndWall) {
            // +theta outward normal: P_r x P_t
            innerIndices.push(a, b, cIdx)
            innerIndices.push(b, d, cIdx)
          } else {
            // -theta outward normal: P_t x P_r
            innerIndices.push(a, cIdx, b)
            innerIndices.push(b, cIdx, d)
          }
        }
      }
    }

    addCutWall(startSeam, false)
    addCutWall(endSeam, true)

    const allIndices = [...outerIndices, ...innerIndices]
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    geo.setAttribute('uv1', new THREE.Float32BufferAttribute(uvs, 2))
    geo.setIndex(allIndices)
    geo.addGroup(0, outerIndices.length, 0)
    geo.addGroup(outerIndices.length, innerIndices.length, 1)
    geo.computeVertexNormals()

    const mid = (COOKIE_SEAMS[startSeam] + (COOKIE_SEAMS[endSeam] > COOKIE_SEAMS[startSeam] ? COOKIE_SEAMS[endSeam] : COOKIE_SEAMS[endSeam] + Math.PI * 2)) / 2
    const seamDiff = wrapAngleDiff(mid, 0)

    return {
      geometry: geo,
      midAngle: seamDiff,
    }
  })
}

/** Organic irregular melted chocolate pool conformed directly to the cookie's baked dome. */
export function createChocolatePoolGeometry(
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  cookieSeed: number,
  poolSeed: number,
) {
  const NR = 12
  const NA = 28
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const v = new THREE.Vector3()

  for (let ir = 0; ir <= NR; ir++) {
    const r = ir / NR
    for (let ia = 0; ia <= NA; ia++) {
      const a = (ia / NA) * Math.PI * 2
      const blob = 0.72 + fbm2(Math.cos(a) * 1.9 + poolSeed, Math.sin(a) * 1.9 + poolSeed, 3) * 0.56
      const px = cx + Math.cos(a) * r * rx * blob
      const pz = cz + Math.sin(a) * r * rz * blob

      // Map (px, pz) back onto normalized sphere coords to sample exact cookie dome surface
      const pr = Math.min(0.95, Math.hypot(px, pz) / 1.08)
      const pAngle = Math.atan2(pz, px)
      const ux = Math.cos(pAngle) * pr
      const uz = Math.sin(pAngle) * pr
      const uy = Math.sqrt(Math.max(0.01, 1 - pr * pr))
      shapeCookieVertex(ux, uy, uz, cookieSeed, v)

      // Smooth rounded liquid meniscus profile sitting flush in the dough
      const lift = Math.pow(Math.max(0, 1 - Math.pow(r, 2.4)), 0.55) * 0.024 - Math.pow(r, 4) * 0.006
      positions.push(v.x, v.y + lift, v.z)
      uvs.push(Math.cos(a) * r * 0.5 + 0.5, Math.sin(a) * r * 0.5 + 0.5)
    }
  }

  for (let ir = 0; ir < NR; ir++) {
    for (let ia = 0; ia < NA; ia++) {
      const a = ir * (NA + 1) + ia
      const b = a + 1
      const c = a + (NA + 1)
      const d = c + 1
      // Outward +Y winding: P_angle x P_radius
      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/** Hand-chopped cleaved chocolate chunk (organic broken couverture block). */
export function createChocolateChunkGeometry(seed = 1) {
  const geo = new THREE.BoxGeometry(0.16, 0.09, 0.14, 3, 2, 3)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const rand = seededRandom(Math.floor(seed * 1000) + 13)
  const shearX = (rand() - 0.5) * 0.35
  const shearZ = (rand() - 0.5) * 0.35
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    let y = pos.getY(i)
    let z = pos.getZ(i)
    const n = fbm(x * 18 + seed, y * 18, z * 18 + seed, 2) - 0.5
    // Cleave corners asymmetrically so it looks hand-chopped
    const bevel = Math.min(1, 0.92 / Math.max(0.5, Math.hypot(x * 7, y * 11, z * 7)))
    x = x * bevel + y * shearX + n * 0.032
    y = y * bevel + n * 0.025
    z = z * bevel + y * shearZ + n * 0.032
    pos.setXYZ(i, x, y, z)
  }
  geo.computeVertexNormals()
  return geo
}

/** Classic domed bakery chocolate chip. */
export function createChipGeometry() {
  const profile = [
    [0, 0],
    [0.52, 0.01],
    [0.54, 0.14],
    [0.42, 0.36],
    [0.24, 0.62],
    [0.08, 0.85],
    [0, 0.92],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const geo = new THREE.LatheGeometry(profile, 18)
  geo.scale(0.115, 0.115, 0.115)
  return geo
}

/** Crisp flaky pyramidal sea salt crystal. */
export function createSaltFlakeGeometry() {
  const geo = new THREE.ConeGeometry(0.024, 0.016, 4)
  geo.scale(1.25, 0.75, 0.9)
  return geo
}

/** Sweeping glossy caramel drizzle ribbon draped across a cookie dome. */
export function createCaramelDrizzleGeometries(cookieSeed: number) {
  const paths: THREE.BufferGeometry[] = []
  const v = new THREE.Vector3()

  for (let line = 0; line < 5; line++) {
    const zOffset = -0.64 + line * 0.32
    const pts: THREE.Vector3[] = []
    const steps = 26
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const maxX = Math.sqrt(Math.max(0.05, 1 - zOffset * zOffset)) * 0.88
      const px = (t * 2 - 1) * maxX
      const pz = zOffset + Math.sin(t * Math.PI * 3.5 + line * 1.4) * 0.09
      const pr = Math.min(0.96, Math.hypot(px, pz) / 1.08)
      const ang = Math.atan2(pz, px)
      const ux = Math.cos(ang) * pr
      const uz = Math.sin(ang) * pr
      const uy = Math.sqrt(Math.max(0.005, 1 - pr * pr))
      shapeCookieVertex(ux, uy, uz, cookieSeed, v)
      const drape = pr > 0.82 ? -0.025 * smoothstep(0.82, 0.96, pr) : 0.012
      pts.push(new THREE.Vector3(v.x, v.y + drape, v.z))
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const tube = new THREE.TubeGeometry(curve, 36, 0.022, 8, false)
    // Flatten vertically slightly so drizzle sits naturally
    const pos = tube.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const u = Math.floor(i / 9) / 36
      const taper = smoothstep(0, 0.12, u) * smoothstep(1, 0.88, u)
      const cPt = curve.getPointAt(clamp01(u))
      pos.setY(i, cPt.y + (pos.getY(i) - cPt.y) * (0.45 + 0.55 * taper))
      pos.setX(i, cPt.x + (pos.getX(i) - cPt.x) * taper)
      pos.setZ(i, cPt.z + (pos.getZ(i) - cPt.z) * taper)
    }
    tube.computeVertexNormals()
    paths.push(tube)
  }

  return paths
}

// ============================================================================
// BROWNIE GEOMETRIES
// ============================================================================

export const BROWNIE_W = 1.92
export const BROWNIE_H = 0.66
export const BROWNIE_D = 1.92

/** Shared jagged split plane X coordinate at (y, z) so left & right brownie halves interlock seamlessly. */
export function brownieSeamX(y: number, z: number, seed = 5) {
  const edgeFade = smoothstep(-BROWNIE_H * 0.48, -BROWNIE_H * 0.15, y) * smoothstep(BROWNIE_H * 0.48, BROWNIE_H * 0.15, y)
  const tear = (fbm(0.4, y * 4.8 + seed, z * 3.6 + seed, 3) - 0.5) * 0.11
  const crumb = (noise3(1.2, y * 18 + seed, z * 18) - 0.5) * 0.026
  return tear * (0.45 + 0.55 * edgeFade) + crumb
}

/** Closed solid sculpted brownie half with crumbly cut edges and jagged torn split face. */
export function createBrownieHalfGeometry(side: -1 | 1, seed = 5, detail: 'high' | 'low' = 'high') {
  const nx = detail === 'high' ? 12 : 8
  const ny = detail === 'high' ? 12 : 8
  const nz = detail === 'high' ? 24 : 16

  const positions: number[] = []
  const uvs: number[] = []
  const colors: number[] = []
  const outerIdx: number[] = []
  const splitIdx: number[] = []

  const halfW = BROWNIE_W / 2
  const halfH = BROWNIE_H / 2
  const halfD = BROWNIE_D / 2

  const outerBase = new THREE.Color('#ffffff')
  const innerCore = new THREE.Color('#9c6344')
  const innerEdge = new THREE.Color('#ffffff')
  const col = new THREE.Color()

  // Map normalized box face coordinates to physical sculpted brownie coordinates
  const evalPoint = (fx: number, fy: number, fz: number) => {
    // fx in [0, 1] across half width: fx=0 is outer cut face, fx=1 is center split face (for side=-1); reversed for side=1
    const isSplitFace = side === -1 ? fx > 0.999 : fx < 0.001
    const baseX = side === -1 ? -halfW + fx * halfW : fx * halfW
    const baseY = fy * halfH
    const baseZ = fz * halfD

    if (isSplitFace) {
      const sx = brownieSeamX(baseY, baseZ, seed)
      return new THREE.Vector3(sx, baseY, baseZ)
    }

    // Subtle oven settle: slightly fuller waist, proud slightly irregular cut sides, rounded corners
    const waist = Math.cos(fy * Math.PI * 0.5) * 0.028
    const sideNoise = (fbm(baseX * 4 + seed, baseY * 6, baseZ * 4 + seed, 3) - 0.5) * 0.036
    const micro = (noise3(baseX * 22, baseY * 22, baseZ * 22) - 0.5) * 0.012
    const cornerSoft = Math.pow(Math.max(0, Math.abs(fz) - 0.85) / 0.15, 2) * 0.022

    const xSign = side === -1 ? -1 : 1
    const outerDistX = side === -1 ? 1 - fx : fx
    const xOffset = outerDistX > 0.85 ? xSign * (waist + sideNoise * 0.7 - cornerSoft) : 0
    const zOffset = Math.sign(fz) * (waist + sideNoise - cornerSoft) * smoothstep(0.3, 0.98, Math.abs(fz))
    const ySwell = fy > 0.9 ? (fbm(baseX * 2.4 + seed, 0.3, baseZ * 2.4, 3) - 0.5) * 0.028 : 0

    return new THREE.Vector3(baseX + xOffset + micro * 0.5, baseY + ySwell + micro * 0.4, baseZ + zOffset + micro * 0.5)
  }

  const addFace = (
    uSteps: number,
    vSteps: number,
    sampler: (u: number, v: number) => { p: THREE.Vector3; u: number; v: number; color: THREE.Color },
    targetIdx: number[],
    flipWinding: boolean,
  ) => {
    const grid: number[][] = []
    for (let iv = 0; iv <= vSteps; iv++) {
      const row: number[] = []
      const vf = iv / vSteps
      for (let iu = 0; iu <= uSteps; iu++) {
        const uf = iu / uSteps
        const s = sampler(uf, vf)
        const id = positions.length / 3
        positions.push(s.p.x, s.p.y, s.p.z)
        uvs.push(s.u, s.v)
        colors.push(s.color.r, s.color.g, s.color.b)
        row.push(id)
      }
      grid.push(row)
    }

    for (let iv = 0; iv < vSteps; iv++) {
      for (let iu = 0; iu < uSteps; iu++) {
        const a = grid[iv][iu]
        const b = grid[iv][iu + 1]
        const c = grid[iv + 1][iu]
        const d = grid[iv + 1][iu + 1]
        if (flipWinding) {
          targetIdx.push(a, c, b)
          targetIdx.push(b, c, d)
        } else {
          targetIdx.push(a, b, c)
          targetIdx.push(b, d, c)
        }
      }
    }
  }

  // +Y top (under crust)
  addFace(
    nx,
    nz,
    (u, v) => ({ p: evalPoint(u, 1, v * 2 - 1), u: u * 0.5, v, color: outerBase }),
    outerIdx,
    true,
  )
  // -Y bottom
  addFace(
    nx,
    nz,
    (u, v) => ({ p: evalPoint(u, -1, v * 2 - 1), u: u * 0.5, v, color: outerBase }),
    outerIdx,
    false,
  )
  // +Z front side
  addFace(
    nx,
    ny,
    (u, v) => ({ p: evalPoint(u, v * 2 - 1, 1), u: u * 0.5, v: v * 0.38, color: outerBase }),
    outerIdx,
    false,
  )
  // -Z back side
  addFace(
    nx,
    ny,
    (u, v) => ({ p: evalPoint(u, v * 2 - 1, -1), u: u * 0.5, v: v * 0.38, color: outerBase }),
    outerIdx,
    true,
  )

  // Outer X side (fx=0 for left facing -X, fx=1 for right facing +X)
  const outerFx = side === -1 ? 0 : 1
  addFace(
    nz,
    ny,
    (u, v) => ({ p: evalPoint(outerFx, v * 2 - 1, u * 2 - 1), u, v: v * 0.38, color: outerBase }),
    outerIdx,
    side === 1,
  )

  // Center torn split face (fx=1 for left facing +X, fx=0 for right facing -X)
  const splitFx = side === -1 ? 1 : 0
  addFace(
    nz,
    ny,
    (u, v) => {
      const fz = u * 2 - 1
      const fy = v * 2 - 1
      const p = evalPoint(splitFx, fy, fz)
      // Moist darker fudgy interior toward center of cross-section
      const centerDist = Math.hypot(fz * 0.9, fy * 1.15)
      const moist = smoothstep(0.95, 0.15, centerDist)
      col.copy(innerEdge).lerp(innerCore, moist * 0.55)
      return { p, u, v: v * 0.38, color: col }
    },
    splitIdx,
    side === -1,
  )

  // Center geometry around the half's local X center (-W/4 or +W/4) so existing half group offset works cleanly
  const localShiftX = (side * BROWNIE_W) / 4
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] -= localShiftX
  }

  const allIndices = [...outerIdx, ...splitIdx]
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('uv1', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.setIndex(allIndices)
  geo.addGroup(0, outerIdx.length, 0)
  geo.addGroup(outerIdx.length, splitIdx.length, 1)
  geo.computeVertexNormals()
  return geo
}

/** Blistered papery crackle crust sheet conforming to one brownie half's top & split seam. */
export function createBrownieCrustGeometry(side: -1 | 1, seed = 3, detail: 'high' | 'low' = 'high') {
  const nx = detail === 'high' ? 24 : 16
  const nz = detail === 'high' ? 40 : 26
  const halfW = BROWNIE_W / 2
  const halfD = BROWNIE_D / 2
  const localShiftX = (side * BROWNIE_W) / 4

  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let iz = 0; iz <= nz; iz++) {
    const vz = iz / nz
    const z = (vz * 2 - 1) * (halfD - 0.01)
    const sx = brownieSeamX(BROWNIE_H / 2, z, 5)
    for (let ix = 0; ix <= nx; ix++) {
      const ux = ix / nx
      const xWorld = side === -1 ? THREE.MathUtils.lerp(-halfW + 0.01, sx, ux) : THREE.MathUtils.lerp(sx, halfW - 0.01, ux)
      const uTex = (xWorld + halfW) / BROWNIE_W

      const vor = voronoi2(xWorld * 3.2 + seed, z * 3.2 - seed, 0.92)
      const crack = -(1 - smoothstep(0.015, 0.09, vor.edge)) * 0.022
      const blister = (fbm(xWorld * 2.6 + vor.id * 2, z * 2.6, seed, 3) - 0.35) * 0.032
      const ySwell = (fbm(xWorld * 2.4 + 5, 0.3, z * 2.4, 3) - 0.5) * 0.028
      const curlEdge = Math.pow(Math.max(0, Math.abs(xWorld) / halfW - 0.88) / 0.12, 2) * -0.01
      const y = ySwell + crack + blister + curlEdge + 0.016

      positions.push(xWorld - localShiftX, y, z)
      uvs.push(uTex, vz)
    }
  }

  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * (nx + 1) + ix
      const b = a + 1
      const c = a + (nx + 1)
      const d = c + 1
      indices.push(a, c, b)
      indices.push(b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('uv1', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/** Thick glossy ganache blanket with organic draped skirt & natural wavy drips. */
export function createGanacheCapGeometry(side: -1 | 1, seed = 11) {
  const nx = 18
  const nz = 28
  const halfW = BROWNIE_W / 2
  const halfD = BROWNIE_D / 2
  const localShiftX = (side * BROWNIE_W) / 4

  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  // Draped sheet extending slightly beyond outer edges so it bends smoothly down into glossy drips
  for (let iz = 0; iz <= nz; iz++) {
    const vz = iz / nz
    const zBase = (vz * 2 - 1) * (halfD + 0.03)
    const sx = brownieSeamX(BROWNIE_H / 2, clamp01((zBase + halfD) / BROWNIE_D) * BROWNIE_D - halfD, 5)
    for (let ix = 0; ix <= nx; ix++) {
      const ux = ix / nx
      const xWorld =
        side === -1
          ? THREE.MathUtils.lerp(-halfW - 0.03, sx, ux)
          : THREE.MathUtils.lerp(sx, halfW + 0.03, ux)

      // Edge droop outside the brownie perimeter -> organic flowing drips!
      const overX = side === -1 ? Math.max(0, -xWorld - halfW + 0.04) : Math.max(0, xWorld - halfW + 0.04)
      const overZ = Math.max(0, Math.abs(zBase) - halfD + 0.04)
      const over = Math.max(overX, overZ)

      const dripWave = Math.max(0, Math.sin(zBase * 7.5 + xWorld * 6.2 + seed) * 0.5 + 0.5)
      const droop = over > 0 ? Math.pow(over / 0.07, 1.5) * (0.09 + dripWave * 0.16) : 0
      const surfaceWave = (fbm(xWorld * 2.2, 0.5, zBase * 2.2, 3) - 0.5) * 0.025
      const thickness = 0.055 - smoothstep(0.0, 0.06, over) * 0.03

      const clampedX = side === -1 ? Math.max(-halfW - 0.015, xWorld) : Math.min(halfW + 0.015, xWorld)
      const clampedZ = THREE.MathUtils.clamp(zBase, -halfD - 0.015, halfD + 0.015)

      positions.push(clampedX - localShiftX, thickness + surfaceWave - droop, clampedZ)
      uvs.push((clampedX + halfW) / BROWNIE_W, vz)
    }
  }

  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * (nx + 1) + ix
      const b = a + 1
      const c = a + (nx + 1)
      const d = c + 1
      indices.push(a, c, b)
      indices.push(b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/** Sculpted dual-lobe convoluted walnut half kernel (not a dodecahedron!). */
export function createWalnutHalfGeometry(seed = 2) {
  const geo = new THREE.SphereGeometry(0.16, 28, 20)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    let y = pos.getY(i)
    let z = pos.getZ(i)
    const nx = x / 0.16
    const ny = y / 0.16
    const nz = z / 0.16

    // Dual-lobe butterfly indentation along x=0 center crease
    const crease = Math.exp(-Math.pow(nx * 4.5, 2))
    const butterfly = 1 + (1 - Math.abs(nz)) * 0.15 - crease * 0.38
    // Convoluted brain-like walnut folds
    const folds = Math.sin(nz * 11 + fbm(nx * 4, ny * 4, nz * 4 + seed, 2) * 3.5) * 0.018 * (1 - crease * 0.5)
    const lobeBumps = (fbm(nx * 6 + seed, ny * 6, nz * 6, 3) - 0.5) * 0.024

    x = x * 1.12
    y = y * 0.48 * butterfly + (ny > 0 ? folds + lobeBumps : 0)
    z = z * 1.32 * (1 - crease * 0.18)
    pos.setXYZ(i, x, y, z)
  }
  geo.computeVertexNormals()
  return geo
}

/** Crisp fractured dark chocolate shard for triple-chocolate garnish. */
export function createChocolateShardGeometry(seed = 1) {
  const shape = new THREE.Shape()
  const rand = seededRandom(Math.floor(seed * 100) + 19)
  shape.moveTo(-0.16, -0.08)
  shape.lineTo(0.18 + rand() * 0.06, -0.05)
  shape.lineTo(0.02 + (rand() - 0.5) * 0.08, 0.34 + rand() * 0.08)
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 })
  geo.center()
  return geo
}

/** Curved chocolate ribbon curl / shaving for garnish & floating particles. */
export function createChocolateCurlGeometry() {
  const nx = 14
  const ny = 6
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let iy = 0; iy <= ny; iy++) {
    const v = iy / ny
    for (let ix = 0; ix <= nx; ix++) {
      const u = ix / nx
      const angle = u * Math.PI * 1.35
      const r = 0.065 - u * 0.015
      const x = Math.cos(angle) * r
      const z = Math.sin(angle) * r
      const y = (v - 0.5) * 0.075 * (1 - Math.pow(u - 0.5, 2) * 1.4) + Math.sin(u * Math.PI) * 0.01
      positions.push(x, y, z)
      uvs.push(u, v)
    }
  }
  for (let iy = 0; iy < ny; iy++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iy * (nx + 1) + ix
      const b = a + 1
      const c = a + (nx + 1)
      const d = c + 1
      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// ============================================================================
// MOLTEN RIBBON & PARTICLE GEOMETRIES
// ============================================================================

/** Smooth tapered flattened molten chocolate ribbon along a 3D spline. */
export function createTaperedRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  radialSegments: number,
  thickness: number,
) {
  const frames = curve.computeFrenetFrames(tubularSegments, false)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const pt = new THREE.Vector3()
  const normal = new THREE.Vector3()

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments
    curve.getPointAt(u, pt)
    const N = frames.normals[i]
    const B = frames.binormals[i]

    // Smooth liquid taper at start/end + natural viscosity thickness swells
    const endTaper = Math.sin(Math.pow(smoothstep(0, 0.08, u) * smoothstep(1, 0.92, u), 0.7) * (Math.PI / 2))
    const swell = 0.85 + Math.sin(u * Math.PI * 7) * 0.22
    const rx = thickness * 1.45 * swell * endTaper
    const ry = thickness * 0.65 * swell * endTaper

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2
      const sin = Math.sin(v)
      const cos = -Math.cos(v)
      normal.x = cos * N.x * rx + sin * B.x * ry
      normal.y = cos * N.y * rx + sin * B.y * ry
      normal.z = cos * N.z * rx + sin * B.z * ry
      positions.push(pt.x + normal.x, pt.y + normal.y, pt.z + normal.z)
      uvs.push(u * 4, j / radialSegments)
    }
  }

  for (let j = 1; j <= tubularSegments; j++) {
    for (let i = 1; i <= radialSegments; i++) {
      const a = (radialSegments + 1) * (j - 1) + (i - 1)
      const b = (radialSegments + 1) * j + (i - 1)
      const c = (radialSegments + 1) * j + i
      const d = (radialSegments + 1) * (j - 1) + i
      indices.push(a, b, d)
      indices.push(b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/** Realistic teardrop-shaped dripping chocolate droplet. */
export function createTeardropGeometry() {
  const pts: THREE.Vector2[] = []
  const steps = 16
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = (t - 0.3) * 0.13
    const r = Math.sin(t * Math.PI) * Math.pow(1 - t * 0.55, 0.75) * 0.044
    pts.push(new THREE.Vector2(Math.max(0.0001, r), y))
  }
  return new THREE.LatheGeometry(pts, 14)
}

/** Organic rough baked crumb morsel (not a smooth crystal!). */
export function createCrumbGeometry(seed = 1) {
  const geo = new THREE.IcosahedronGeometry(0.045, 1)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const n = 0.55 + fbm(x * 26 + seed, y * 26, z * 26 + seed, 2) * 0.9
    pos.setXYZ(i, x * n * 1.15, y * n * 0.8, z * n)
  }
  geo.computeVertexNormals()
  return geo
}
