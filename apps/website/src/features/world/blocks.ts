import { Color } from 'three'

export interface BlockKind {
  color: Color
  sideColor?: Color
  jitter: number
  glow: number
  hasGrassEdge: boolean
}

type BlockOptions = Partial<Omit<BlockKind, 'color' | 'sideColor'>> & { sideColor?: string }

const DEFINITIONS = {
  grass: ['#8fb35c', { sideColor: '#8f6d4b', hasGrassEdge: true }],
  dirt: ['#8f6d4b'],
  sand: ['#ead9ab'],
  stone: ['#a3a8a4', { jitter: 0.1 }],
  trunk: ['#6b4e38'],
  leaf: ['#5f9152', { jitter: 0.16 }],
  leafLight: ['#7aa957', { jitter: 0.16 }],
  blossom: ['#f2b8c0', { jitter: 0.1 }],
  plank: ['#c99d63'],
  wood: ['#8a6340'],
  white: ['#f4f3ee', { jitter: 0.03 }],
  red: ['#be1e2d'],
  ink: ['#26262a'],
  glass: ['#8fb9c4', { glow: 1 }],
  lamp: ['#ffd98a', { glow: 1, jitter: 0.02 }],
  letter: ['#ffffff', { glow: 0.8, jitter: 0 }],
  path: ['#c9b98f'],
  octopus: ['#c9202f', { jitter: 0.08 }],
  octopusLight: ['#dd4450', { jitter: 0.06 }],
  octopusDark: ['#97141f', { jitter: 0.08 }],
  yellow: ['#f2c14e'],
} satisfies Record<string, [string, BlockOptions?]>

export type BlockName = keyof typeof DEFINITIONS
export type BlockId = number

export const EMPTY: BlockId = 0

const names = Object.keys(DEFINITIONS) as BlockName[]

export const BLOCK = Object.fromEntries(names.map((name, index) => [name, index + 1])) as Record<BlockName, BlockId>

const kinds = names.map((name): BlockKind => {
  const [color, options = {}] = DEFINITIONS[name] as [string, BlockOptions?]
  const { sideColor, ...rest } = options
  return {
    jitter: 0.07,
    glow: 0,
    hasGrassEdge: false,
    ...rest,
    color: new Color(color),
    sideColor: sideColor ? new Color(sideColor) : undefined,
  }
})

export const blockKind = (id: BlockId) => kinds[id - 1]
