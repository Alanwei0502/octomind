import {
  BoxGeometry,
  CanvasTexture,
  Color,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NearestFilter,
  Vector3,
} from 'three'
import { BLOCK } from './blocks'
import { createBlockInstances, createVoxelMesh, placeInstance, unitBlock } from './blockMesh'
import { approach, clamp, lerp, noiseAt, randomAt, smoothstep } from './math'
import { VoxelModel } from './voxelGrid'

const ARM_COUNT = 8
const LINKS_PER_ARM = 30
const HEAD_SCALE = 0.8
const LID_OPEN = 1.85
const LID_SHUT = 0.5
const BLINK_SECONDS = 0.16

function createHead() {
  const model = new VoxelModel()
  const isInside = (x: number, y: number, z: number) => {
    const lift = (y - 9) / 9
    const width = y < 5 ? 6.4 : 7.6
    const leaningZ = z + Math.max(0, lift) * 2.2
    const height = lift * (y < 9 ? 0.82 : 1)
    return (x / width) ** 2 + height ** 2 + (leaningZ / (width * 0.92)) ** 2 < 1
  }
  for (let x = -8; x < 8; x++)
    for (let y = 0; y < 18; y++)
      for (let z = -11; z < 8; z++) {
        if (!isInside(x + 0.5, y + 0.5, z + 0.5)) continue
        const patch = noiseAt(x * 0.42 + 9, y * 0.42 + z * 0.3 + 5)
        const isLight = patch > 0.74 || (y > 13 && patch > 0.56)
        model.set(x, y, z, y < 3 ? BLOCK.octopusDark : isLight ? BLOCK.octopusLight : BLOCK.octopus)
      }
  const mesh = createVoxelMesh(model)
  mesh.scale.setScalar(HEAD_SCALE)
  return mesh
}

function createEye(side: number) {
  const white = new Mesh(new BoxGeometry(2.8, 3.2, 0.8), new MeshBasicMaterial({ color: '#fff' }))
  const pupil = new Mesh(new BoxGeometry(1.5, 2, 0.3), new MeshBasicMaterial({ color: '#1a1a1a' }))
  const spark = new Mesh(new BoxGeometry(0.55, 0.55, 0.3), new MeshBasicMaterial({ color: '#fff' }))
  const lid = new Mesh(new BoxGeometry(3.3, 0.7, 1.1), new MeshLambertMaterial({ color: '#97141f' }))
  spark.position.set(0.4, 0.55, 0.1)
  pupil.position.z = 0.5
  pupil.add(spark)
  lid.position.set(0, LID_OPEN, 0.1)
  const group = new Group().add(white, pupil, lid)
  group.position.set(side * 2.95, 5.9, 5.75)
  return { group, white, pupil, lid }
}

function createHeldBlock(icon: HTMLCanvasElement) {
  const map = new CanvasTexture(icon)
  map.magFilter = NearestFilter
  map.minFilter = LinearFilter
  map.generateMipmaps = false
  const material = new MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.18 })
  const mesh = new Mesh(unitBlock, material)
  mesh.castShadow = true
  mesh.visible = false
  return mesh
}

function createFan(overshoot: number, width: number, centerY: number, height: number) {
  return Array.from({ length: ARM_COUNT }, (_, i) => {
    const angle = Math.PI * (1 + overshoot - (i / (ARM_COUNT - 1)) * (1 + overshoot * 2))
    return new Vector3(Math.cos(angle) * width, centerY + Math.sin(angle) * height, 4.5)
  })
}

const WIDE_FAN = createFan(0.04, 13, 7.4, 12)
const NARROW_FAN = createFan(0.1, 11.3, 8, 11.5)

const quadratic = (from: number, middle: number, to: number, t: number) =>
  (1 - t) ** 2 * from + 2 * (1 - t) * t * middle + t * t * to

interface OctopusPose {
  time: number
  seconds: number
  raise: number
  selected: number
  isNarrow: boolean
  leanX: number
  leanY: number
}

export function createOctopus(icons: HTMLCanvasElement[]) {
  const body = new Group().add(createHead())
  const eyes = [-1, 1].map(createEye)
  eyes.forEach((eye) => body.add(eye.group))
  const links = createBlockInstances(ARM_COUNT * LINKS_PER_ARM)
  const suckers = createBlockInstances(ARM_COUNT * LINKS_PER_ARM)
  const heldBlocks = icons.map(createHeldBlock)
  const group = new Group().add(body, links, suckers, ...heldBlocks)

  const tint = new Color()
  for (let arm = 0; arm < ARM_COUNT; arm++)
    for (let link = 0; link < LINKS_PER_ARM; link++) {
      const index = arm * LINKS_PER_ARM + link
      const shade = 1 + (randomAt(arm, link) - 0.5) * 0.14 - (link / LINKS_PER_ARM) * 0.12
      links.setColorAt(index, tint.set(link % 5 === 3 ? '#dd4450' : '#c9202f').multiplyScalar(shade))
      suckers.setColorAt(index, tint.set('#f0a9a2'))
    }

  const highlight = new Float32Array(ARM_COUNT)
  const root = new Vector3()
  const bend = new Vector3()
  const tip = new Vector3()
  let nextBlink = 2.4

  function updateArm(arm: number, { time, seconds, raise, selected, isNarrow }: OctopusPose) {
    const direction = Math.PI * (1.12 - (arm / (ARM_COUNT - 1)) * 1.24)
    const outward = Math.cos(direction)
    const isBehindText = outward < -0.3
    const raised = smoothstep(raise * 1.5 - (arm % 4) * 0.12)
    highlight[arm] = lerp(highlight[arm], Number(arm === selected), seconds ? approach(7, seconds) : 1)

    tip.copy((isNarrow ? NARROW_FAN : WIDE_FAN)[arm])
    tip.x += Math.sin(time * 0.9 + arm * 1.7) * 0.45
    tip.y += Math.sin(time * 1.2 + arm) * 0.5 + highlight[arm] * 1.2
    tip.z += highlight[arm] * 3
    root.set(outward * 4, 2, Math.sin(direction) * 3.4)
    bend.set(Math.sign(tip.x) * Math.max(Math.abs(tip.x) * 1.2 + 2, 13), tip.y > 12 ? 5 : -3, 5)

    for (let link = 0; link < LINKS_PER_ARM; link++) {
      const t = link / (LINKS_PER_ARM - 1)
      const swing = direction + Math.sin(t * 3.2 - time * 0.8 + arm * 2.1) * 0.34 * t
      const reach = 4 + t * (13 + (arm % 3) * 1.6)
      const curl = Math.max(0, t - 0.62) * (9 + (arm % 3) * 3) * (0.7 + 0.3 * Math.sin(time * 0.8 + arm))
      const ripple = Math.sin(t * 6.6 - time * 1.05 + arm * 1.3) * t * 2.2

      const x = lerp(Math.cos(swing) * reach * (isBehindText ? 0.72 : 1), quadratic(root.x, bend.x, tip.x, t), raised)
      const y = lerp(1.9 + ripple - t * 1.2 + curl, quadratic(root.y, bend.y, tip.y, t), raised)
      const z = lerp(Math.sin(swing) * reach * 0.8 + 1, quadratic(root.z, bend.z, tip.z, t), raised)
      const size = lerp(2.5, 0.85, Math.pow(t, 0.8))
      const suckerSize = link % 2 && t > 0.15 ? size * 0.42 : 0
      const index = arm * LINKS_PER_ARM + link
      placeInstance(links, index, [x, y, z], size)
      placeInstance(suckers, index, [x, y - size * 0.1, z + size * 0.42], [suckerSize, suckerSize, suckerSize * 0.9])
    }

    const block = heldBlocks[arm]
    if (!block) return
    const size = raised * (3 + highlight[arm] * 1.1)
    block.visible = raised > 0.02
    block.scale.setScalar(size)
    block.position.set(tip.x, tip.y + size * 0.5 + 0.2, tip.z)
    block.rotation.y = Math.sin(time * 0.7 + arm) * 0.16 + (1 - raised) * 3
  }

  function updateFace({ time, leanX, leanY }: OctopusPose) {
    if (time > nextBlink + BLINK_SECONDS) nextBlink = time + 2 + randomAt(time) * 3.5
    const isBlinking = time > nextBlink
    body.position.y = Math.sin(time * 1.1) * 0.3 - 0.4
    body.rotation.y = leanX * 0.14 + Math.sin(time * 0.4) * 0.04
    for (const { white, pupil, lid } of eyes) {
      white.scale.y = isBlinking ? 0.16 : 1
      pupil.visible = !isBlinking
      lid.position.y = isBlinking ? LID_SHUT : LID_OPEN
      pupil.position.x = clamp(leanX * 0.75 + Math.sin(time * 0.5) * 0.15, -0.6, 0.6)
      pupil.position.y = clamp(leanY * 0.6, -0.5, 0.4)
    }
  }

  return {
    group,
    heldBlocks,
    update(pose: OctopusPose) {
      for (let arm = 0; arm < ARM_COUNT; arm++) updateArm(arm, pose)
      links.instanceMatrix.needsUpdate = suckers.instanceMatrix.needsUpdate = true
      updateFace(pose)
    },
  }
}
