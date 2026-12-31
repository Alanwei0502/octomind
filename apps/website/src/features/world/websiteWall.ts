import { Color } from 'three'
import { createBlockInstances, createUnitBlock, placeInstance } from './blockMesh'
import { clamp, randomAt } from './math'

const COLORS: Record<string, string> = {
  k: '#26262a',
  w: '#f7f7f3',
  g: '#d3d8d5',
  r: '#be1e2d',
  s: '#9fd0dc',
  y: '#ffe08a',
  h: '#7fa556',
  d: '#5f8a48',
  t: '#8b9391',
  c: '#ead9ab',
}

const MOCK_WEBSITE = [
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  'krkykhkkwwwwwwwwwwwwwwwwkkkk',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwww',
  'wrrwwwwwwwwwwwwttwttwttwrrrw',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwww',
  'wwwwwwwwwwwwsssssssssssssssw',
  'wkkkkkkkkwwwsssssssssssyyssw',
  'wwwwwwwwwwwwssswwssssssyyssw',
  'wkkkkkkwwwwwsswwwwsssssssssw',
  'wwwwwwwwwwwwssssssssshhhsssw',
  'wtttttttwwwwssshhhsshhhhhssw',
  'wtttttwwwwwwshhhhhhhhhhhhhsw',
  'wwwwwwwwwwwwhhhddhhhhddhhhhw',
  'wrrrrwwwwwwwdddddddddddddddw',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwww',
  'wcccccccwwssssssswwgggggggww',
  'wcccccccwwssssssswwgggggggww',
  'wttttwwwwwttttwwwwwttttwwwww',
]

const LEFT = 50
const BOTTOM = 3.5
const DEPTH = -17.5
const DROP_HEIGHT = 15
const DROP_DURATION = 0.14
const ROW_JITTER = 2.6

export function createWebsiteWall() {
  const rows = MOCK_WEBSITE.length
  const tiles = MOCK_WEBSITE.flatMap((line, lineIndex) =>
    [...line].map((code, column) => {
      const row = rows - 1 - lineIndex
      const order = (row + randomAt(column, lineIndex) * ROW_JITTER) / (rows + ROW_JITTER)
      return { x: LEFT + column, y: BOTTOM + row, color: COLORS[code], start: order * (1 - DROP_DURATION - 0.02) }
    }),
  )
  const mesh = createBlockInstances(tiles.length, createUnitBlock(0.55))
  const tint = new Color()
  tiles.forEach((tile, i) => mesh.setColorAt(i, tint.set(tile.color)))
  let current = -1

  return {
    mesh,
    update(progress: number) {
      if (Math.abs(progress - current) < 0.0004) return
      current = progress
      tiles.forEach((tile, i) => {
        const landed = clamp((progress - tile.start) / DROP_DURATION)
        const height = 1 - landed ** 2
        const size = landed ? 0.3 + 0.7 * landed : 0
        placeInstance(mesh, i, [tile.x, tile.y + height * DROP_HEIGHT, DEPTH + height * 3], size)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}
