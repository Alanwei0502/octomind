import { describe, expect, it } from 'vitest'
import { findBlockOnRay } from './findBlockOnRay'

const isTarget = (x: number, y: number, z: number) => x === 5 && y === 3 && z === 0

describe('findBlockOnRay', () => {
  it('reports the block and the side that faces the viewer', () => {
    expect(findBlockOnRay([0.5, 3.5, 0.5], [1, 0, 0], isTarget)).toEqual({ cell: [5, 3, 0], face: [-1, 0, 0] })
  })

  it('reports the top side when looking down', () => {
    expect(findBlockOnRay([5.5, 9.5, 0.5], [0, -1, 0], isTarget)).toEqual({ cell: [5, 3, 0], face: [0, 1, 0] })
  })

  it('finds nothing when the ray misses', () => {
    expect(findBlockOnRay([0.5, 8.5, 0.5], [1, 0, 0], isTarget)).toBeNull()
  })

  it('stops at the water surface', () => {
    const isSeabed = (_x: number, y: number) => y === -3
    expect(findBlockOnRay([0.5, 5.5, 0.5], [0, -1, 0], isSeabed)).toBeNull()
  })
})
