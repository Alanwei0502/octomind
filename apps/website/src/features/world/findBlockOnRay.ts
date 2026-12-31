import type { Vec3 } from './math'

const MAX_STEPS = 420
const LOWEST_REACHABLE = 1

export interface BlockHit {
  cell: Vec3
  face: Vec3
}

export function findBlockOnRay(
  origin: Vec3,
  direction: Vec3,
  isSolid: (x: number, y: number, z: number) => boolean,
): BlockHit | null {
  const cell = origin.map(Math.floor) as Vec3
  const step = direction.map(Math.sign) as Vec3
  const crossing = direction.map((speed) => Math.abs(1 / speed)) as Vec3
  const next = direction.map((speed, axis) => {
    if (speed > 0) return (cell[axis] + 1 - origin[axis]) / speed
    if (speed < 0) return (cell[axis] - origin[axis]) / speed
    return Infinity
  }) as Vec3

  for (let n = 0; n < MAX_STEPS; n++) {
    const axis = next.indexOf(Math.min(...next))
    cell[axis] += step[axis]
    next[axis] += crossing[axis]
    const isUnderwater = cell[1] < LOWEST_REACHABLE
    if (isUnderwater && step[1] <= 0) return null
    if (isSolid(...cell)) {
      const face: Vec3 = [0, 0, 0]
      face[axis] = -step[axis]
      return { cell, face }
    }
  }
  return null
}
