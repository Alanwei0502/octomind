import { describe, expect, it } from 'vitest'
import { createBlockGeometry } from './blockGeometry'
import { BLOCK } from './blocks'
import { VoxelModel } from './voxelGrid'

const VERTICES_PER_FACE = 4

function countFaces(cells: [number, number, number][]) {
  const model = new VoxelModel()
  cells.forEach((cell) => model.set(...cell, BLOCK.stone))
  const geometry = createBlockGeometry(model.get, model.min, model.max)
  return geometry.getAttribute('position').count / VERTICES_PER_FACE
}

describe('createBlockGeometry', () => {
  it('skips the bottom face at the lowest layer', () => {
    expect(countFaces([[0, 0, 0]])).toBe(5)
  })

  it('drops the faces hidden between two touching blocks', () => {
    expect(
      countFaces([
        [0, 0, 0],
        [1, 0, 0],
      ]),
    ).toBe(8)
  })

  it('draws nothing for a block buried on every side', () => {
    const shell: [number, number, number][] = []
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) shell.push([x, y, z])
    const hollow = shell.filter((cell) => cell.join() !== '1,1,1')
    expect(countFaces(shell)).toBe(45)
    expect(countFaces(hollow)).toBe(51)
  })
})
