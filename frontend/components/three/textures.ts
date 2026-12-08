import * as THREE from 'three'
import type { BrownieTopping } from '@/lib/products'
import { clamp01, fbm2, hash2, noise2, smoothstep, voronoi2 } from './noise'

export type PBRMapSet = {
  map: THREE.DataTexture
  normalMap: THREE.DataTexture
  roughnessMap: THREE.DataTexture
  aoMap?: THREE.DataTexture
}

const cache = new Map<string, PBRMapSet>()

function buildDataTex(data: Uint8Array, size: number, srgb: boolean, repeat = 1) {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

function heightToNormal(height: Float32Array, size: number, strength: number, wrap = true) {
  const out = new Uint8Array(size * size * 4)
  const sample = (x: number, y: number) => {
    const sx = wrap ? ((x % size) + size) % size : Math.min(size - 1, Math.max(0, x))
    const sy = wrap ? ((y % size) + size) % size : Math.min(size - 1, Math.max(0, y))
    return height[sy * size + sx]
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1)
      const t = sample(x, y - 1)
      const tr = sample(x + 1, y - 1)
      const l = sample(x - 1, y)
      const r = sample(x + 1, y)
      const bl = sample(x - 1, y + 1)
      const b = sample(x, y + 1)
      const br = sample(x + 1, y + 1)
      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength
      const invLen = 1 / Math.hypot(dx, dy, 1)
      const idx = (y * size + x) * 4
      out[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255)
      out[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255)
      out[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255)
      out[idx + 3] = 255
    }
  }
  return out
}

const _tmpRgb = { r: 0, g: 0, b: 0 }

function hexToRgb(hex: string): [number, number, number] {
  const c = new THREE.Color(hex)
  c.getRGB(_tmpRgb, THREE.SRGBColorSpace)
  return [_tmpRgb.r, _tmpRgb.g, _tmpRgb.b]
}

function writeRgb(buf: Uint8Array, idx: number, r: number, g: number, b: number) {
  buf[idx] = Math.round(clamp01(r) * 255)
  buf[idx + 1] = Math.round(clamp01(g) * 255)
  buf[idx + 2] = Math.round(clamp01(b) * 255)
  buf[idx + 3] = 255
}

/** High-detail PBR maps for outer baked cookie dough (porous crumb, caramelized ridges, micro-fissures). */
export function getCookieMaps(doughHex: string, edgeHex: string, _seed: number, sugarDust = false): PBRMapSet {
  const key = `cookie-${doughHex}-${edgeHex}-${sugarDust}`
  const existing = cache.get(key)
  if (existing) return existing

  const seed = 2.4
  const size = 160
  const height = new Float32Array(size * size)
  const albedo = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)
  const ao = new Uint8Array(size * size * 4)

  const [dr, dg, db] = hexToRgb(doughHex)
  const [er, eg, eb] = hexToRgb(edgeHex)
  const warmPeak: [number, number, number] = [Math.min(1, dr * 1.16 + 0.06), Math.min(1, dg * 1.16 + 0.06), Math.min(1, db * 1.15 + 0.05)]

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const warpX = fbm2(u * 4 + seed, v * 4 + 2.1, 2) * 0.45
      const warpY = fbm2(u * 4 + 5.3, v * 4 + seed, 2) * 0.45
      const cr = voronoi2((u + warpX * 0.35) * 6.5, (v + warpY * 0.35) * 6.5, 0.95)
      const fissure = 1 - smoothstep(0.02, 0.14, cr.edge)
      const finePore = fbm2(u * 24 + seed, v * 24 + seed * 0.5, 2)
      const microGrain = hash2(x + seed * 17, y + seed * 31)
      const porePit = smoothstep(0.62, 0.78, finePore) * 0.35
      const swell = fbm2(u * 8 + warpX, v * 8 + warpY, 3)

      const h = swell * 0.55 + (1 - porePit) * 0.28 - fissure * 0.58 + (microGrain - 0.5) * 0.12
      const pIdx = y * size + x
      height[pIdx] = h

      const toastMask = clamp01(swell * 0.9 + (microGrain - 0.5) * 0.25)
      let r = dr * (1 - toastMask * 0.35) + warmPeak[0] * (toastMask * 0.35)
      let g = dg * (1 - toastMask * 0.35) + warmPeak[1] * (toastMask * 0.35)
      let b = db * (1 - toastMask * 0.35) + warmPeak[2] * (toastMask * 0.35)

      // Darken caramelized fissures and micro-pores
      const darkMix = clamp01(fissure * 0.72 + porePit * 0.48)
      r = r * (1 - darkMix) + er * darkMix * 0.78
      g = g * (1 - darkMix) + eg * darkMix * 0.74
      b = b * (1 - darkMix) + eb * darkMix * 0.72

      // Tiny baked brown-sugar crystallization specks
      if (microGrain > 0.94 && fissure < 0.2) {
        r *= 0.65
        g *= 0.6
        b *= 0.55
      }

      // Subtle powdered-sugar speckling for red velvet
      let roughness = 0.88 - toastMask * 0.26 + fissure * 0.08 + porePit * 0.08
      if (sugarDust && swell > 0.56 && microGrain > 0.89 && fissure < 0.15) {
        const dust = (microGrain - 0.89) * 8.5
        r = r * (1 - dust) + 0.97 * dust
        g = g * (1 - dust) + 0.95 * dust
        b = b * (1 - dust) + 0.93 * dust
        roughness = 0.95
      }

      const idx = pIdx * 4
      writeRgb(albedo, idx, r, g, b)
      const rv = clamp01(roughness)
      writeRgb(rough, idx, rv, rv, rv)
      const aoVal = clamp01(1 - fissure * 0.58 - porePit * 0.35)
      writeRgb(ao, idx, aoVal, aoVal, aoVal)
    }
  }

  const normalBytes = heightToNormal(height, size, 2.7, false)
  const set: PBRMapSet = {
    map: buildDataTex(albedo, size, true),
    normalMap: buildDataTex(normalBytes, size, false),
    roughnessMap: buildDataTex(rough, size, false),
    aoMap: buildDataTex(ao, size, false),
  }
  cache.set(key, set)
  return set
}

/** Moist aerated soft-baked dough or dense fudgy brownie interior cross-section PBR maps. */
export function getInteriorCrumbMaps(baseHex: string, _seed: number, fudgeBias = 0): PBRMapSet {
  const key = `crumb-${baseHex}-${fudgeBias}`
  const existing = cache.get(key)
  if (existing) return existing

  const seed = 4.2
  const size = 160
  const height = new Float32Array(size * size)
  const albedo = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)
  const ao = new Uint8Array(size * size * 4)

  const [br, bg, bb] = hexToRgb(baseHex)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const cells = voronoi2(u * 14 + seed, v * 14 + seed * 0.6, 0.95)
      const alveoli = smoothstep(0.18, 0.42, cells.f1)
      const coarse = fbm2(u * 7 + seed, v * 7 + 3.1, 3)
      const micro = hash2(x * 1.3 + seed, y * 1.7 + seed)
      const moistPatch = smoothstep(0.52, 0.72, fbm2(u * 5 + 9.2, v * 5 + 1.4, 2))

      const h = coarse * 0.5 + (1 - alveoli) * 0.35 + (micro - 0.5) * 0.15
      const pIdx = y * size + x
      height[pIdx] = h

      const cavityDark = 1 - alveoli * (0.42 + fudgeBias * 0.15)
      const moistDark = 1 - moistPatch * (0.18 + fudgeBias * 0.25)
      const lightLift = 0.85 + coarse * 0.32
      const factor = cavityDark * moistDark * lightLift

      const idx = pIdx * 4
      writeRgb(albedo, idx, br * factor, bg * factor, bb * factor)

      // Moist pockets & fudge veins reflect light; dry torn crumb ridges stay matte
      const rv = clamp01(0.88 - moistPatch * (0.35 + fudgeBias * 0.24) + alveoli * 0.08)
      writeRgb(rough, idx, rv, rv, rv)
      const aoVal = clamp01(1 - alveoli * 0.55)
      writeRgb(ao, idx, aoVal, aoVal, aoVal)
    }
  }

  const normalBytes = heightToNormal(height, size, 3.1, true)
  const set: PBRMapSet = {
    map: buildDataTex(albedo, size, true, 1.5),
    normalMap: buildDataTex(normalBytes, size, false, 1.5),
    roughnessMap: buildDataTex(rough, size, false, 1.5),
    aoMap: buildDataTex(ao, size, false, 1.5),
  }
  cache.set(key, set)
  return set
}

/** Voronoi papery crackle crust (or marbled cream cheese swirl for red velvet brownie). */
export function getBrownieCrustMaps(crustHex: string, topping: BrownieTopping, seed = 3): PBRMapSet {
  const key = `crust-${crustHex}-${topping}-${seed}`
  const existing = cache.get(key)
  if (existing) return existing

  const size = 224
  const height = new Float32Array(size * size)
  const albedo = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)
  const ao = new Uint8Array(size * size * 4)

  const [cr, cg, cb] = hexToRgb(crustHex)
  const flakeTint: [number, number, number] = [
    Math.min(1, cr * 1.42 + 0.08),
    Math.min(1, cg * 1.38 + 0.06),
    Math.min(1, cb * 1.32 + 0.04),
  ]

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const pIdx = y * size + x
      const idx = pIdx * 4

      if (topping === 'swirl') {
        const wx = fbm2(u * 3.5 + seed, v * 3.5 + 1.1, 3)
        const wy = fbm2(u * 3.5 + 6.7, v * 3.5 + seed, 3)
        const swirlWave = Math.sin((u * 2.8 + wx * 1.9) * Math.PI * 2 + Math.cos((v * 2.2 + wy * 1.6) * Math.PI * 2))
        const creamMask = smoothstep(-0.1, 0.32, swirlWave)
        const fine = fbm2(u * 18, v * 18, 2)
        const micro = hash2(x, y)

        height[pIdx] = creamMask * 0.25 + fine * 0.25 + (micro - 0.5) * 0.06
        const r = cr * (1 - creamMask) + 0.96 * creamMask * (0.94 + fine * 0.08)
        const g = cg * (1 - creamMask) + 0.91 * creamMask * (0.94 + fine * 0.08)
        const b = cb * (1 - creamMask) + 0.81 * creamMask * (0.94 + fine * 0.08)

        // Subtle sugar dusting specs
        const dust = micro > 0.972 ? 0.45 : 0
        writeRgb(albedo, idx, r * (1 - dust) + dust, g * (1 - dust) + dust, b * (1 - dust) + dust)
        const rv = clamp01(0.82 - creamMask * 0.44 + dust * 0.2)
        writeRgb(rough, idx, rv, rv, rv)
        const aoVal = clamp01(0.82 + creamMask * 0.18)
        writeRgb(ao, idx, aoVal, aoVal, aoVal)
        continue
      }

      const warp = fbm2(u * 5 + seed, v * 5 + 2.7, 3) * 0.28
      const vor = voronoi2((u + warp) * 7.5, (v + warp) * 7.5, 0.92)
      const crack = 1 - smoothstep(0.015, 0.085, vor.edge)
      const blister = fbm2(u * 9 + vor.id * 4, v * 9 + vor.id * 3, 3)
      const micro = hash2(x + 9, y + 17)

      // Raised papery plates with sharp sunken cocoa crevices
      const h = (1 - crack) * (0.55 + blister * 0.35 + vor.id * 0.12) - crack * 0.55 + (micro - 0.5) * 0.05
      height[pIdx] = h

      const shinePlate = (1 - crack) * (0.45 + vor.id * 0.55)
      let r = cr * (1 - shinePlate * 0.5) + flakeTint[0] * (shinePlate * 0.5)
      let g = cg * (1 - shinePlate * 0.5) + flakeTint[1] * (shinePlate * 0.5)
      let b = cb * (1 - shinePlate * 0.5) + flakeTint[2] * (shinePlate * 0.5)

      // Darken crack channels
      const fissureDark = 1 - crack * 0.58
      r *= fissureDark
      g *= fissureDark
      b *= fissureDark

      let rv = clamp01(0.24 + crack * 0.68 + (1 - shinePlate) * 0.12)

      // Velvety cocoa powder dusting on molten Belgian brownie
      if (topping === 'molten') {
        const dustField = fbm2(u * 12 + 4.1, v * 12 + 8.3, 3)
        const dust = smoothstep(0.35, 0.72, dustField) * (0.55 + micro * 0.35)
        r = r * (1 - dust) + 0.24 * dust
        g = g * (1 - dust) + 0.10 * dust
        b = b * (1 - dust) + 0.05 * dust
        rv = clamp01(rv * (1 - dust * 0.6) + 0.94 * dust * 0.6)
      }

      writeRgb(albedo, idx, r, g, b)
      writeRgb(rough, idx, rv, rv, rv)
      const aoVal = clamp01(1 - crack * 0.62)
      writeRgb(ao, idx, aoVal, aoVal, aoVal)
    }
  }

  const normalBytes = heightToNormal(height, size, topping === 'swirl' ? 1.8 : 2.9, true)
  const set: PBRMapSet = {
    map: buildDataTex(albedo, size, true),
    normalMap: buildDataTex(normalBytes, size, false),
    roughnessMap: buildDataTex(rough, size, false),
    aoMap: buildDataTex(ao, size, false),
  }
  cache.set(key, set)
  return set
}

/** Subtle glossy surface micro-ripples for melted chocolate, ganache, and tempered chunks. */
export function getChocolateMaps(): Pick<PBRMapSet, 'normalMap' | 'roughnessMap'> {
  const key = 'choc-gloss'
  const existing = cache.get(key)
  if (existing) return existing

  const size = 128
  const height = new Float32Array(size * size)
  const rough = new Uint8Array(size * size * 4)
  const albedo = new Uint8Array(size * size * 4)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const flow = fbm2(u * 6, v * 6, 3)
      const ripple = Math.sin(u * Math.PI * 6 + flow * 5) * 0.15 + noise2(u * 14, v * 14) * 0.2
      height[y * size + x] = flow * 0.4 + ripple
      const idx = (y * size + x) * 4
      const rv = clamp01(0.08 + flow * 0.12)
      writeRgb(rough, idx, rv, rv, rv)
      writeRgb(albedo, idx, 1, 1, 1)
    }
  }

  const set: PBRMapSet = {
    map: buildDataTex(albedo, size, true),
    normalMap: buildDataTex(heightToNormal(height, size, 0.7, true), size, false),
    roughnessMap: buildDataTex(rough, size, false),
  }
  cache.set(key, set)
  return set
}

/** Roasted walnut kernel PBR maps (warm golden-amber pellicle with nutty ridges). */
export function getWalnutMaps(): PBRMapSet {
  const key = 'walnut-pbr'
  const existing = cache.get(key)
  if (existing) return existing

  const size = 128
  const height = new Float32Array(size * size)
  const albedo = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const ridge = Math.abs(Math.sin((u * 5 + fbm2(u * 4, v * 4, 3) * 1.4) * Math.PI))
      const grain = fbm2(u * 16, v * 16, 3)
      height[y * size + x] = ridge * 0.6 + grain * 0.4
      const idx = (y * size + x) * 4
      const light = 0.55 + ridge * 0.45
      writeRgb(albedo, idx, 0.72 * light, 0.46 * light, 0.22 * light)
      const rv = clamp01(0.75 - ridge * 0.25)
      writeRgb(rough, idx, rv, rv, rv)
    }
  }

  const set: PBRMapSet = {
    map: buildDataTex(albedo, size, true),
    normalMap: buildDataTex(heightToNormal(height, size, 2.2, true), size, false),
    roughnessMap: buildDataTex(rough, size, false),
  }
  cache.set(key, set)
  return set
}

/** Lightweight neutral alabaster granular powder/dough micro-texture (tintable via material color). */
export function getPowderMaps(): PBRMapSet {
  const key = 'powder-neutral-pbr'
  const existing = cache.get(key)
  if (existing) return existing

  const size = 112
  const height = new Float32Array(size * size)
  const albedo = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const soft = fbm2(u * 10, v * 10, 2)
      const grain = hash2(x * 1.3, y * 1.7)
      const h = soft * 0.65 + grain * 0.35
      height[y * size + x] = h
      const idx = (y * size + x) * 4
      const shade = 0.84 + h * 0.16
      writeRgb(albedo, idx, shade, shade, shade)
      const rv = clamp01(0.76 + (1 - h) * 0.2)
      writeRgb(rough, idx, rv, rv, rv)
    }
  }

  const set: PBRMapSet = {
    map: buildDataTex(albedo, size, true, 2),
    normalMap: buildDataTex(heightToNormal(height, size, 1.4, true), size, false, 2),
    roughnessMap: buildDataTex(rough, size, false, 2),
  }
  cache.set(key, set)
  return set
}
