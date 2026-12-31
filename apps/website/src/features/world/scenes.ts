import { Color, Vector3 } from 'three'
import { smoothstep, type Vec3 } from './math'

interface Shot {
  eye: Vector3
  look: Vector3
  textSide: 1 | -1
  sideShift: number
  stackedShift: number
  stackedReach: number
}

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

export const SHOTS: Shot[] = [
  { eye: v(17, 13, 43), look: v(-1, 6.5, -8), textSide: 1, sideShift: 0.235, stackedShift: -0.2, stackedReach: 1.42 },
  { eye: v(0, 11, 53), look: v(0, 10.5, 0), textSide: 1, sideShift: 0.19, stackedShift: 0.215, stackedReach: 1.75 },
  { eye: v(54, 13, 33), look: v(63.5, 11, -17), textSide: -1, sideShift: 0.19, stackedShift: 0.2, stackedReach: 1.62 },
  {
    eye: v(97, 11, 28),
    look: v(108.5, 8.5, -12),
    textSide: 1,
    sideShift: 0.19,
    stackedShift: 0.17,
    stackedReach: 1.45,
  },
  { eye: v(138, 9, 32), look: v(153, 14, -14), textSide: 1, sideShift: 0.19, stackedShift: 0.21, stackedReach: 1.75 },
]

const COLOR_KEYS = ['high', 'low', 'deep', 'shallow', 'glint', 'sunlight', 'ground', 'sun', 'cloud'] as const
type ColorKey = (typeof COLOR_KEYS)[number]

export interface Atmosphere {
  colors: Record<ColorKey, Color>
  sunPower: number
  skyPower: number
  sunPosition: Vec3
  lightFrom: Vec3
}

type AtmosphereInput = Omit<Atmosphere, 'colors'> & { colors: Record<ColorKey, string> }

const atmosphere = ({ colors, ...rest }: AtmosphereInput): Atmosphere => ({
  ...rest,
  colors: Object.fromEntries(COLOR_KEYS.map((key) => [key, new Color(colors[key])])) as Record<ColorKey, Color>,
})

export const createAtmospheres = () => [
  atmosphere({
    colors: {
      high: '#6fb9d6',
      low: '#dff1ec',
      deep: '#2f8f9f',
      shallow: '#8ed6cc',
      glint: '#f4fffb',
      sunlight: '#fff2d8',
      ground: '#a9b59a',
      sun: '#fff9e4',
      cloud: '#ffffff',
    },
    sunPower: 0.62,
    skyPower: 0.58,
    sunPosition: [150, 190, -420],
    lightFrom: [38, 60, 40],
  }),
  atmosphere({
    colors: {
      high: '#58a9d4',
      low: '#d8eff2',
      deep: '#267f9b',
      shallow: '#7fcfcf',
      glint: '#ffffff',
      sunlight: '#fff6e6',
      ground: '#a4b3a4',
      sun: '#fffdf2',
      cloud: '#ffffff',
    },
    sunPower: 0.64,
    skyPower: 0.6,
    sunPosition: [-60, 290, -400],
    lightFrom: [22, 66, 44],
  }),
  atmosphere({
    colors: {
      high: '#7fb0cf',
      low: '#fbe3bd',
      deep: '#3a8494',
      shallow: '#a2d2bd',
      glint: '#fff3d6',
      sunlight: '#ffe0a8',
      ground: '#b0a791',
      sun: '#fff0bd',
      cloud: '#fff4e2',
    },
    sunPower: 0.72,
    skyPower: 0.52,
    sunPosition: [-190, 120, -420],
    lightFrom: [-34, 46, 46],
  }),
  atmosphere({
    colors: {
      high: '#5f6fa3',
      low: '#f7b48c',
      deep: '#3f5f86',
      shallow: '#c79c96',
      glint: '#ffd9b5',
      sunlight: '#ffab78',
      ground: '#7c7390',
      sun: '#ffd79a',
      cloud: '#ffd3bd',
    },
    sunPower: 0.5,
    skyPower: 0.5,
    sunPosition: [150, 48, -420],
    lightFrom: [-44, 34, 38],
  }),
  atmosphere({
    colors: {
      high: '#101a38',
      low: '#3a4d78',
      deep: '#142443',
      shallow: '#335a78',
      glint: '#b9d0ea',
      sunlight: '#a9c1f0',
      ground: '#2b3352',
      sun: '#f3f5ff',
      cloud: '#5d6c93',
    },
    sunPower: 0.36,
    skyPower: 0.42,
    sunPosition: [70, 210, -420],
    lightFrom: [34, 56, 40],
  }),
]

export function betweenScenes<Scene>(scenes: Scene[], view: number) {
  const index = Math.min(scenes.length - 2, Math.floor(view))
  return { from: scenes[index], to: scenes[index + 1], blend: smoothstep(view - index) }
}
