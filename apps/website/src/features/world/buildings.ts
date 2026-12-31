import { BLOCK, EMPTY, type BlockId } from './blocks'
import type { Terrain } from './terrain'

export const LIGHTHOUSE = { x: 154, z: -15 }

const POS_SIGN = ['###.###.###', '#.#.#.#.#..', '###.#.#.###', '#...#.#...#', '#...###.###']

const GARDEN_TREES = [
  [46, -12, 4],
  [48, -21, 5],
  [79, -9, 4],
  [97, -18, 4],
  [119, -15, 5],
  [120, -8, 3],
  [160, -19, 4],
  [144, -18, 4],
]

const VILLAGE_LAMPS = [
  [-9, -18],
  [6, -19],
  [-26, -20],
]

const LIGHTHOUSE_LAMPS = [
  [-7, 5],
  [7, 6],
  [-3, 9],
]

export function addBuildings(terrain: Terrain) {
  GARDEN_TREES.forEach(([x, z, height], i) => terrain.plantTree(x, z, height, i % 3 ? BLOCK.leaf : BLOCK.blossom))
  addCottage(terrain, -1, -26)
  addCottage(terrain, -20, -27)
  addWebsiteScaffold(terrain)
  addShop(terrain)
  addLighthouse(terrain)
  VILLAGE_LAMPS.forEach(([x, z]) => addLampPost(terrain, x, z))
}

function addLampPost(terrain: Terrain, x: number, z: number) {
  const ground = terrain.topAt(x, z)
  if (ground < 1) return
  terrain.grid.fill([x, ground + 1, z], [x, ground + 2, z], BLOCK.wood)
  terrain.grid.set(x, ground + 3, z, BLOCK.lamp)
}

function addCottage(terrain: Terrain, x: number, z: number) {
  const { grid } = terrain
  const width = 7
  const depth = 5
  const middle = x + 3
  const front = z + depth - 1
  const ground = Math.max(1, terrain.topAt(middle, z + depth))
  terrain.flatten(x - 1, z - 1, x + width, z + depth + 1, ground)
  grid.fill([x, ground + 1, z], [x + width - 1, ground + 4, front], BLOCK.white)
  grid.fill([x + 1, ground + 1, z + 1], [x + width - 2, ground + 4, front - 1], EMPTY)
  for (const cornerX of [x, x + width - 1])
    for (const cornerZ of [z, front])
      grid.fill([cornerX, ground + 1, cornerZ], [cornerX, ground + 4, cornerZ], BLOCK.wood)
  grid.fill([middle, ground + 1, front], [middle, ground + 2, front], BLOCK.wood)
  for (const windowX of [middle - 2, middle + 2])
    grid.fill([windowX, ground + 2, front], [windowX, ground + 3, front], BLOCK.glass)
  for (let i = 0; i * 2 <= depth + 1; i++)
    grid.fill([x - 1, ground + 5 + i, z - 1 + i], [x + width, ground + 5 + i, z + depth - i], BLOCK.ink)
}

function addWebsiteScaffold({ grid }: Terrain) {
  grid.fill([51, 1, -24], [77, 2, -8], BLOCK.grass)
  grid.fill([48, 2, -18], [78, 2, -15], BLOCK.path)
  for (const x of [48, 78]) grid.fill([x, 3, -18], [x, 21, -18], BLOCK.wood)
  for (const y of [9, 15]) grid.fill([48, y, -19], [78, y, -19], BLOCK.plank)
  for (const x of [48, 58, 68, 78]) grid.fill([x, 3, -20], [x, 20, -20], BLOCK.wood)
  grid.fill([80, 2, -14], [80, 4, -14], BLOCK.white)
  grid.fill([80, 2, -13], [80, 3, -13], BLOCK.plank)
  grid.fill([81, 2, -14], [81, 3, -14], BLOCK.red)
}

function addShop(terrain: Terrain) {
  const { grid } = terrain
  const x = 101
  const y = 2
  const z = -17
  const width = 15
  const depth = 9
  const right = x + width - 1
  const front = z + depth - 1

  terrain.flatten(x - 2, z - 1, right + 2, front + 5, y)
  grid.fill([x - 1, y, front + 1], [right + 1, y, front + 4], BLOCK.path)

  grid.fill([x, y + 1, z], [right, y + 7, front], BLOCK.white)
  grid.fill([x + 1, y + 1, z + 1], [right - 1, y + 6, front], EMPTY)
  grid.fill([x + 1, y, z + 1], [right - 1, y, front], BLOCK.plank)
  grid.fill([x + 1, y + 1, z + 1], [right - 1, y + 6, z + 1], BLOCK.lamp)

  for (let shelf = 0; shelf < 3; shelf++)
    grid.fill([x + 2 + shelf * 4, y + 3, z + 2], [x + 4 + shelf * 4, y + 3, z + 2], BLOCK.wood)
  const goods = [BLOCK.red, BLOCK.yellow, BLOCK.leaf, BLOCK.white]
  for (let i = 0; i < 11; i++) if (i % 4 < 3) grid.set(x + 2 + i, y + 4, z + 2, goods[(i % 4) + Number(i > 5)])

  for (const postX of [x, right]) grid.fill([postX, y + 1, front], [postX, y + 7, front], BLOCK.wood)
  grid.fill([x + 1, y + 1, front], [x + 9, y + 2, front], BLOCK.plank)
  grid.fill([x + 6, y + 3, front], [x + 8, y + 4, front], BLOCK.ink)
  grid.set(x + 7, y + 4, front + 1, BLOCK.letter)

  grid.fill([x - 1, y + 8, z - 1], [right + 1, y + 8, front + 1], BLOCK.wood)
  for (let i = -1; i <= width; i++)
    for (let step = 0; step < 3; step++) {
      const isRedStripe = ((i + 1) >> 1) % 2 === 1
      grid.set(x + i, y + 7 - Number(step > 1), front + 1 + step, isRedStripe ? BLOCK.red : BLOCK.white)
    }

  grid.fill([x, y + 9, front], [right, y + 15, front], BLOCK.ink)
  POS_SIGN.forEach((line, row) =>
    [...line].forEach((pixel, column) => {
      if (pixel === '#') grid.set(x + 2 + column, y + 14 - row, front, BLOCK.letter)
    }),
  )

  for (const lampX of [x - 2, right + 2]) {
    grid.fill([lampX, y + 1, front + 4], [lampX, y + 3, front + 4], BLOCK.wood)
    grid.set(lampX, y + 4, front + 4, BLOCK.lamp)
  }

  grid.fill([x + 6, 1, front + 5], [x + 8, 1, front + 14], BLOCK.plank)
  for (const pierZ of [front + 7, front + 13])
    for (const pierX of [x + 5, x + 9]) grid.fill([pierX, -3, pierZ], [pierX, 2, pierZ], BLOCK.wood)
}

function addLighthouse(terrain: Terrain) {
  const { grid } = terrain
  const { x, z } = LIGHTHOUSE
  terrain.flatten(x - 5, z - 5, x + 5, z + 6, 4)

  const addDisc = (y: number, radius: number, block: BlockId) => {
    for (let a = -5; a <= 5; a++)
      for (let b = -5; b <= 5; b++) if (Math.hypot(a, b) < radius) grid.set(x + a, y, z + b, block)
  }

  addDisc(5, 4.6, BLOCK.stone)
  for (let y = 6; y < 22; y++) {
    const isRedStripe = ((y - 6) >> 2) % 2 === 1
    addDisc(y, y < 12 ? 3.7 : 3.2, isRedStripe ? BLOCK.red : BLOCK.white)
  }
  grid.fill([x, 6, z + 3], [x, 8, z + 3], BLOCK.wood)
  for (const y of [11, 17]) grid.set(x, y, z + 3, BLOCK.lamp)
  addDisc(22, 4.6, BLOCK.ink)
  for (let y = 23; y < 26; y++) addDisc(y, 2.3, BLOCK.lamp)
  addDisc(26, 3.7, BLOCK.ink)
  addDisc(27, 2.3, BLOCK.ink)
  grid.set(x, 28, z, BLOCK.ink)

  LIGHTHOUSE_LAMPS.forEach(([a, b]) => addLampPost(terrain, x + a, z + b))
}
