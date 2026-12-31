import { BufferGeometry, Color, Float32BufferAttribute } from 'three'
import { blockKind } from './blocks'
import { randomAt, type Vec3 } from './math'
import type { ReadBlock } from './voxelGrid'

const FACES: { normal: Vec3; corners: Vec3[] }[] = [
  {
    normal: [1, 0, 0],
    corners: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 1],
      [1, 1, 0],
    ],
  },
  {
    normal: [-1, 0, 0],
    corners: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
      [0, 1, 1],
    ],
  },
  {
    normal: [0, 1, 0],
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [0, 1, 0],
      [1, 1, 0],
    ],
  },
  {
    normal: [0, -1, 0],
    corners: [
      [0, 0, 0],
      [1, 0, 0],
      [0, 0, 1],
      [1, 0, 1],
    ],
  },
  {
    normal: [0, 0, 1],
    corners: [
      [0, 0, 1],
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
    ],
  },
  {
    normal: [0, 0, -1],
    corners: [
      [1, 0, 0],
      [0, 0, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  },
]

const CORNER_BRIGHTNESS = [0.6, 0.74, 0.88, 1]

function cornerOpenness(read: ReadBlock, facing: Vec3, corner: Vec3, axis: number) {
  const firstAxis = (axis + 1) % 3
  const secondAxis = (axis + 2) % 3
  const first: Vec3 = [...facing]
  const second: Vec3 = [...facing]
  const diagonal: Vec3 = [...facing]
  first[firstAxis] += corner[firstAxis] * 2 - 1
  second[secondAxis] += corner[secondAxis] * 2 - 1
  diagonal[firstAxis] = first[firstAxis]
  diagonal[secondAxis] = second[secondAxis]
  const blockedFirst = Number(read(...first) > 0)
  const blockedSecond = Number(read(...second) > 0)
  const blockedDiagonal = Number(read(...diagonal) > 0)
  return blockedFirst && blockedSecond ? 0 : 3 - blockedFirst - blockedSecond - blockedDiagonal
}

export function createBlockGeometry(read: ReadBlock, min: Vec3, max: Vec3) {
  const position: number[] = []
  const normal: number[] = []
  const color: number[] = []
  const cell: number[] = []
  const traits: number[] = []
  const index: number[] = []
  const faceColor = new Color()

  for (let x = min[0]; x < max[0]; x++)
    for (let y = min[1]; y < max[1]; y++)
      for (let z = min[2]; z < max[2]; z++) {
        const block = read(x, y, z)
        if (!block) continue
        const kind = blockKind(block)
        const shade = 1 + (randomAt(x, y, z) - 0.5) * 2 * kind.jitter

        for (const { normal: direction, corners } of FACES) {
          const facing: Vec3 = [x + direction[0], y + direction[1], z + direction[2]]
          const isHidden = read(...facing) > 0
          const isWorldFloor = direction[1] < 0 && y === min[1]
          if (isHidden || isWorldFloor) continue

          const base = position.length / 3
          const axis = direction.findIndex(Boolean)
          const openness = corners.map((corner) => cornerOpenness(read, facing, corner, axis))
          faceColor.copy(kind.sideColor && direction[1] <= 0 ? kind.sideColor : kind.color).multiplyScalar(shade)

          corners.forEach((corner, i) => {
            const brightness = CORNER_BRIGHTNESS[openness[i]]
            position.push(x + corner[0], y + corner[1], z + corner[2])
            normal.push(...direction)
            color.push(faceColor.r * brightness, faceColor.g * brightness, faceColor.b * brightness)
            cell.push(x + 0.5, y + 0.5, z + 0.5)
            traits.push(Number(kind.hasGrassEdge), kind.glow)
          })

          const splitAlongFirstDiagonal = openness[0] + openness[3] > openness[1] + openness[2]
          const triangles = splitAlongFirstDiagonal ? [0, 1, 3, 0, 3, 2] : [0, 1, 2, 2, 1, 3]
          index.push(...triangles.map((offset) => base + offset))
        }
      }

  return new BufferGeometry()
    .setAttribute('position', new Float32BufferAttribute(position, 3))
    .setAttribute('normal', new Float32BufferAttribute(normal, 3))
    .setAttribute('color', new Float32BufferAttribute(color, 3))
    .setAttribute('cell', new Float32BufferAttribute(cell, 3))
    .setAttribute('traits', new Float32BufferAttribute(traits, 2))
    .setIndex(index)
}
