import { BLOCK, EMPTY, type BlockId } from './blocks'
import { noiseAt, randomAt, type Vec3 } from './math'
import { VoxelGrid } from './voxelGrid'

const WORLD_MIN: Vec3 = [-62, -4, -66]
const WORLD_SIZE: Vec3 = [250, 40, 100]
export const SEABED = WORLD_MIN[1]

interface Island {
  x: number
  z: number
  radius: number
  height: number
  isFlat?: boolean
  stretch?: number
}

const ISLANDS = {
  home: { x: -6, z: -36, radius: 25, height: 13, stretch: 0.72 },
  behindHome: { x: 22, z: -60, radius: 10, height: 6 },
  besideHome: { x: 29, z: -20, radius: 8, height: 3 },
  website: { x: 63, z: -15, radius: 20, height: 2.2, isFlat: true, stretch: 0.75 },
  shop: { x: 108, z: -11, radius: 15, height: 2.2, isFlat: true, stretch: 0.85 },
  lighthouse: { x: 152, z: -14, radius: 13, height: 4.2, isFlat: true },
  farWest: { x: 40, z: -54, radius: 13, height: 9 },
  farMiddle: { x: 88, z: -52, radius: 17, height: 11 },
  farEast: { x: 132, z: -50, radius: 12, height: 8 },
  farthestEast: { x: 172, z: -48, radius: 11, height: 7 },
} satisfies Record<string, Island>

const FORESTED: Island[] = [
  ISLANDS.home,
  ISLANDS.home,
  ISLANDS.home,
  ISLANDS.home,
  ISLANDS.behindHome,
  ISLANDS.besideHome,
  ISLANDS.farWest,
  ISLANDS.farMiddle,
  ISLANDS.farMiddle,
  ISLANDS.farEast,
  ISLANDS.farthestEast,
]

const TREE_ATTEMPTS = 150
const TREE_CLEARANCE = [
  [3, 0],
  [-3, 0],
  [0, 3],
  [0, -3],
  [2, 2],
  [-2, 2],
  [2, -2],
  [-2, -2],
]

function groundHeight(x: number, z: number) {
  let height = SEABED
  for (const island of Object.values(ISLANDS) as Island[]) {
    const dx = (x - island.x) * (island.stretch ?? 1)
    const dz = z - island.z
    const coastline = island.radius * (0.82 + noiseAt(x * 0.13 + island.x, z * 0.13) * 0.42)
    const inland = 1 - Math.hypot(dx, dz) / coastline
    if (inland < -0.4) continue
    const roughness = noiseAt(x * 0.11 + 40, z * 0.11 + 9)
    const slope = inland * 9
    const plateau = Math.min(slope, island.height + roughness * 0.7)
    const hill = inland * 4 + Math.pow(Math.max(inland, 0), 1.5) * island.height * (0.55 + roughness * 1.1)
    height = Math.max(height, inland < 0 ? slope : island.isFlat ? plateau : hill)
  }
  return Math.floor(height)
}

export class Terrain {
  readonly grid = new VoxelGrid(WORLD_MIN, WORLD_SIZE)
  private readonly surface = new Map<string, number>()

  constructor() {
    this.raiseIslands()
    this.plantForests()
  }

  topAt(x: number, z: number) {
    return this.surface.get(`${x},${z}`) ?? SEABED
  }

  flatten(x0: number, z0: number, x1: number, z1: number, height: number) {
    this.grid.fill([x0, height + 1, z0], [x1, height + 8, z1], EMPTY)
    this.grid.fill([x0, 0, z0], [x1, height - 1, z1], BLOCK.dirt)
    this.grid.fill([x0, height, z0], [x1, height, z1], BLOCK.grass)
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) this.surface.set(`${x},${z}`, height)
  }

  plantTree(x: number, z: number, height: number, leaves: BlockId) {
    const ground = this.topAt(x, z)
    if (ground < 1) return
    const radius = height > 4 ? 2.7 : 2.2
    const reach = Math.ceil(radius)
    for (let a = -reach; a <= reach; a++)
      for (let b = -reach; b <= reach; b++)
        for (let c = -reach; c <= reach; c++) {
          const isLeaf = Math.hypot(a, b * 1.2, c) < radius - randomAt(x + a, b, z + c) * 0.55
          if (isLeaf) this.grid.set(x + a, ground + height + b, z + c, leaves)
        }
    this.grid.fill([x, ground + 1, z], [x, ground + height, z], BLOCK.trunk)
  }

  private raiseIslands() {
    const { min, max } = this.grid
    for (let x = min[0]; x < max[0]; x++)
      for (let z = min[2]; z < max[2]; z++) {
        const height = groundHeight(x, z)
        if (height <= SEABED) continue
        this.surface.set(`${x},${z}`, height)
        const neighbours = [
          groundHeight(x + 1, z),
          groundHeight(x - 1, z),
          groundHeight(x, z + 1),
          groundHeight(x, z - 1),
        ]
        const steepness = height - Math.min(...neighbours)
        for (let y = SEABED; y <= height; y++) this.grid.set(x, y, z, groundBlock(height, height - y, steepness))
      }
  }

  private plantForests() {
    for (let n = 0; n < TREE_ATTEMPTS; n++) {
      const island = FORESTED[n % FORESTED.length]
      const angle = randomAt(n, 1) * 6.28
      const distance = Math.sqrt(randomAt(n, 2)) * island.radius * 0.74
      const x = Math.round(island.x + Math.cos(angle) * distance)
      const z = Math.round(island.z + Math.sin(angle) * distance)
      const ground = this.topAt(x, z)
      const isPlantable = this.grid.get(x, ground, z) === BLOCK.grass && ground <= 9
      const isCrowded = TREE_CLEARANCE.some(([a, b]) => this.grid.get(x + a, ground + 4, z + b))
      if (!isPlantable || isCrowded) continue
      const leaves = randomAt(n, 4) > 0.86 ? BLOCK.blossom : randomAt(n, 5) > 0.5 ? BLOCK.leaf : BLOCK.leafLight
      this.plantTree(x, z, 3 + Math.floor(randomAt(n, 3) * 3), leaves)
    }
  }
}

function groundBlock(height: number, depth: number, steepness: number) {
  if (height <= 0) return BLOCK.sand
  if (steepness > 2 || depth > 2) return BLOCK.stone
  if (depth > 0) return BLOCK.dirt
  return height > 10 ? BLOCK.stone : BLOCK.grass
}
