import { EMPTY, type BlockId } from './blocks'
import type { Vec3 } from './math'

export type ReadBlock = (x: number, y: number, z: number) => BlockId

export class VoxelGrid {
  readonly max: Vec3
  private readonly cells: Uint8Array

  constructor(
    readonly min: Vec3,
    readonly size: Vec3,
  ) {
    this.max = [min[0] + size[0], min[1] + size[1], min[2] + size[2]]
    this.cells = new Uint8Array(size[0] * size[1] * size[2])
  }

  get: ReadBlock = (x, y, z) => {
    const index = this.indexOf(x, y, z)
    return index < 0 ? EMPTY : this.cells[index]
  }

  set(x: number, y: number, z: number, block: BlockId) {
    const index = this.indexOf(x, y, z)
    if (index >= 0) this.cells[index] = block
  }

  fill([x0, y0, z0]: Vec3, [x1, y1, z1]: Vec3, block: BlockId) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, block)
  }

  private indexOf(x: number, y: number, z: number) {
    const i = x - this.min[0]
    const j = y - this.min[1]
    const k = z - this.min[2]
    const [width, height, depth] = this.size
    const outside = i < 0 || j < 0 || k < 0 || i >= width || j >= height || k >= depth
    return outside ? -1 : (i * height + j) * depth + k
  }
}

export class VoxelModel {
  readonly min: Vec3 = [Infinity, Infinity, Infinity]
  readonly max: Vec3 = [-Infinity, -Infinity, -Infinity]
  private readonly cells = new Map<string, BlockId>()

  get: ReadBlock = (x, y, z) => this.cells.get(`${x},${y},${z}`) ?? EMPTY

  set(x: number, y: number, z: number, block: BlockId) {
    this.cells.set(`${x},${y},${z}`, block)
    ;[x, y, z].forEach((value, axis) => {
      this.min[axis] = Math.min(this.min[axis], value)
      this.max[axis] = Math.max(this.max[axis], value + 1)
    })
  }
}
