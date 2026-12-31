import { Color, Group } from 'three'
import { createBlockInstances, placeInstance } from './blockMesh'
import type { BlockHit } from './findBlockOnRay'
import { approach, lerp, type Vec3 } from './math'

const MAX_BLOCKS = 400
const MAX_CHIPS = 60
const CHIPS_PER_BURST = 9
const GRAVITY = 22
const COLORS = ['#be1e2d', '#f4f3ee', '#f2c14e', '#6fb1c9', '#c99d63', '#26262a']

interface PlacedBlock {
  cell: Vec3
  color: string
  size: number
}

interface Chip {
  position: Vec3
  velocity: Vec3
  life: number
  color: string
}

const scatter = (range: number) => (Math.random() - 0.5) * range
const isSameCell = (a: Vec3, b: Vec3) => a.every((value, axis) => value === b[axis])

export function createPlacedBlocks() {
  const blockMesh = createBlockInstances(MAX_BLOCKS)
  const chipMesh = createBlockInstances(MAX_CHIPS)
  blockMesh.count = chipMesh.count = 0
  const tint = new Color()
  let blocks: PlacedBlock[] = []
  let leaving: PlacedBlock[] = []
  let chips: Chip[] = []
  let placedSoFar = 0

  function burst([x, y, z]: Vec3, color: string) {
    const added = Array.from({ length: CHIPS_PER_BURST }, (): Chip => ({
      position: [x + 0.5, y + 0.6, z + 0.5],
      velocity: [scatter(7), 3 + Math.random() * 5, scatter(7)],
      life: 1,
      color,
    }))
    chips = [...chips, ...added].slice(-MAX_CHIPS)
  }

  function updateBlocks(seconds: number, isMoving: boolean) {
    const speed = isMoving ? approach(16, seconds) : 1
    blocks.forEach((block) => (block.size = lerp(block.size, 1, speed)))
    leaving.forEach((block) => (block.size = lerp(block.size, 0, speed)))
    leaving = leaving.filter((block) => block.size > 0.02)
    const visible = [...blocks, ...leaving].slice(0, MAX_BLOCKS)
    visible.forEach(({ cell: [x, y, z], color, size }, i) => {
      const height = i < blocks.length ? (1 - size) * 2.5 : 0
      placeInstance(blockMesh, i, [x + 0.5, y + 0.5 + height, z + 0.5], size * 1.001)
      blockMesh.setColorAt(i, tint.set(color))
    })
    blockMesh.count = visible.length
    blockMesh.instanceMatrix.needsUpdate = blockMesh.instanceColor!.needsUpdate = true
  }

  function updateChips(seconds: number, isMoving: boolean) {
    chips.forEach((chip) => {
      chip.velocity[1] -= GRAVITY * seconds
      chip.position = chip.position.map((value, axis) => value + chip.velocity[axis] * seconds) as Vec3
      chip.life -= seconds * 1.7
    })
    chips = isMoving ? chips.filter((chip) => chip.life > 0) : []
    chips.forEach(({ position, life, color }, i) => {
      placeInstance(chipMesh, i, position, life * 0.3)
      chipMesh.setColorAt(i, tint.set(color))
    })
    chipMesh.count = chips.length
    chipMesh.instanceMatrix.needsUpdate = chipMesh.instanceColor!.needsUpdate = true
  }

  return {
    group: new Group().add(blockMesh, chipMesh),
    has: (...cell: Vec3) => blocks.some((block) => isSameCell(block.cell, cell)),
    toggle({ cell, face }: BlockHit) {
      const existing = blocks.find((block) => isSameCell(block.cell, cell))
      if (existing) {
        blocks = blocks.filter((block) => block !== existing)
        leaving.push(existing)
        burst(existing.cell, existing.color)
      } else if (blocks.length < MAX_BLOCKS) {
        const color = COLORS[placedSoFar++ % COLORS.length]
        const target: Vec3 = [cell[0] + face[0], cell[1] + face[1], cell[2] + face[2]]
        blocks.push({ cell: target, color, size: 0 })
        burst(target, color)
      }
      return blocks.length
    },
    update(seconds: number, isMoving: boolean) {
      updateBlocks(seconds, isMoving)
      updateChips(seconds, isMoving)
    },
  }
}
