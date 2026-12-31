export type Vec3 = [number, number, number]

const SEED = 7

export const fract = (value: number) => value - Math.floor(value)
export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount
export const approach = (rate: number, seconds: number) => 1 - Math.exp(-seconds * rate)

export function smoothstep(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

export function randomAt(x: number, y = 0, z = 0) {
  return fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + SEED) * 43758.5453)
}

export function noiseAt(x: number, z: number) {
  const cellX = Math.floor(x)
  const cellZ = Math.floor(z)
  const u = smoothstep(x - cellX)
  const v = smoothstep(z - cellZ)
  const near = lerp(randomAt(cellX, cellZ), randomAt(cellX + 1, cellZ), u)
  const far = lerp(randomAt(cellX, cellZ + 1), randomAt(cellX + 1, cellZ + 1), u)
  return lerp(near, far, v)
}

export const mixVec3 = (from: Vec3, to: Vec3, amount: number): Vec3 => [
  lerp(from[0], to[0], amount),
  lerp(from[1], to[1], amount),
  lerp(from[2], to[2], amount),
]
