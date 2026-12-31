import './rawColors'
import {
  BoxGeometry,
  EdgesGeometry,
  Fog,
  LinearSRGBColorSpace,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PCFShadowMap,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three'

import { createBlockMaterial, createDropInDepthMaterial, sharedUniforms } from './blockMaterial'
import { createVoxelMesh } from './blockMesh'
import { createBoats } from './boats'
import { addBuildings } from './buildings'
import { createCameraRig } from './cameraRig'
import { findBlockOnRay } from './findBlockOnRay'
import { createHelpers } from './helpers'
import { createLighthouseBeam } from './lighthouseBeam'
import { createLighting, starlightAt } from './lighting'
import { approach, lerp, smoothstep, type Vec3 } from './math'
import { createOctopus } from './octopus'
import { createPlacedBlocks } from './placedBlocks'
import { createSky } from './sky'
import { Terrain } from './terrain'
import { createWater } from './water'
import { createWebsiteWall } from './websiteWall'

const SERVICES_VIEW = 1
const BUILD_FINISHED = 1.4
const LONGEST_FRAME = 0.05
const SLOW_FRAME_MS = 30
const PAUSED_FRAME_MS = 400
const SLOW_FRAMES_BEFORE_DOWNSCALE = 45
const LOWEST_PIXEL_RATIO = 0.75
const UI_ELEMENTS = 'a, button, input, textarea, label, header, footer, nav, [data-panel]'

export interface WorldOptions {
  canvas: HTMLCanvasElement
  serviceIcons: HTMLCanvasElement[]
  stackedLayoutQuery: string
  onServicePick: (index: number) => void
  onBlockCountChange: (count: number) => void
}

export interface World {
  setScroll: (view: number, websiteProgress: number) => void
  setSelectedService: (index: number) => void
  setMoving: (isMoving: boolean) => void
  dispose: () => void
}

export function createWorld(options: WorldOptions): World {
  const { canvas, serviceIcons, onServicePick, onBlockCountChange } = options
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const isPhone = Math.min(innerWidth, innerHeight) < 560
  const stackedLayout = matchMedia(options.stackedLayoutQuery)
  const terrain = new Terrain()
  addBuildings(terrain)

  const land = createVoxelMesh(terrain.grid, createBlockMaterial({ dropsIn: true }))
  land.customDepthMaterial = createDropInDepthMaterial()
  land.frustumCulled = false

  const scene = new Scene()
  const fog = new Fog('#cfe8e8', 70, 210)
  scene.fog = fog
  const { camera, look, update: updateCamera } = createCameraRig()
  const sky = createSky()
  const water = createWater(terrain)
  const lighting = createLighting({ sky, water, fog, shadowMapSize: isPhone ? 1024 : 2048 })
  const octopus = createOctopus(serviceIcons)
  const helpers = createHelpers(terrain)
  const websiteWall = createWebsiteWall()
  const boats = createBoats()
  const beam = createLighthouseBeam()
  const placedBlocks = createPlacedBlocks()
  const outline = new LineSegments(
    new EdgesGeometry(new BoxGeometry(1.02, 1.02, 1.02)),
    new LineBasicMaterial({ color: '#1a1a1a' }),
  )
  outline.visible = false
  scene.add(
    sky.group,
    lighting.group,
    land,
    water.mesh,
    octopus.group,
    helpers.group,
    websiteWall.mesh,
    boats.group,
    beam.group,
    placedBlocks.group,
    outline,
  )

  const target = { view: 0, website: 0, leanX: 0, leanY: 0 }
  const current = { ...target }
  const raycaster = new Raycaster()
  const listeners = new AbortController()
  let isMoving = true
  let needsFrame = true
  let selectedService = 0
  let time = 0
  let previousFrame = 0
  let pixelRatio = 1
  let slowFrames = 0
  let animationFrame = 0
  sharedUniforms.build.value = 0

  function resize() {
    pixelRatio = Math.min(devicePixelRatio || 1, isPhone ? 2 : 1.75)
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(innerWidth, innerHeight, false)
    needsFrame = true
  }

  function lowerResolutionWhenSlow(elapsed: number) {
    const isSlow = elapsed > SLOW_FRAME_MS && elapsed < PAUSED_FRAME_MS
    slowFrames = isSlow ? slowFrames + 1 : Math.max(0, slowFrames - 0.5)
    if (slowFrames <= SLOW_FRAMES_BEFORE_DOWNSCALE || pixelRatio <= LOWEST_PIXEL_RATIO) return
    pixelRatio = Math.max(LOWEST_PIXEL_RATIO, pixelRatio * 0.8)
    renderer.setPixelRatio(pixelRatio)
    slowFrames = 0
  }

  function advance(seconds: number) {
    time += seconds
    current.view = lerp(current.view, target.view, approach(5, seconds))
    current.website = lerp(current.website, target.website, approach(7, seconds))
    current.leanX = lerp(current.leanX, target.leanX, approach(3, seconds))
    current.leanY = lerp(current.leanY, target.leanY, approach(3, seconds))
    sharedUniforms.build.value = Math.min(BUILD_FINISHED, sharedUniforms.build.value + seconds * 0.5)
  }

  function jumpToTarget() {
    current.view = Math.round(target.view)
    current.website = target.website
    current.leanX = current.leanY = 0
    sharedUniforms.build.value = BUILD_FINISHED
  }

  function renderFrame(now: number) {
    animationFrame = requestAnimationFrame(renderFrame)
    const elapsed = now - previousFrame
    previousFrame = now
    if (!isMoving && !needsFrame) return
    needsFrame = false

    const seconds = isMoving ? Math.min(LONGEST_FRAME, elapsed / 1000) : 0
    if (isMoving) {
      lowerResolutionWhenSlow(elapsed)
      advance(seconds)
    } else {
      jumpToTarget()
    }

    const { view, leanX, leanY } = current
    const isStacked = stackedLayout.matches
    sharedUniforms.time.value = time
    updateCamera({ view, width: innerWidth, height: innerHeight, isStacked, leanX, leanY })
    lighting.update(view, time, camera.position, look)
    octopus.update({
      time,
      seconds,
      raise: smoothstep(1 - Math.abs(view - SERVICES_VIEW) * 1.25),
      selected: selectedService,
      isNarrow: isStacked,
      leanX,
      leanY,
    })
    helpers.update(time)
    websiteWall.update(current.website)
    boats.update(time)
    beam.update(time, starlightAt(view))
    placedBlocks.update(seconds, isMoving)
    renderer.render(scene, camera)
  }

  function pointAt(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest(UI_ELEMENTS)) return {}
    raycaster.setFromCamera(
      new Vector2((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2),
      camera,
    )
    const isAtServices = Math.abs(current.view - SERVICES_VIEW) < 0.5
    const held = isAtServices ? raycaster.intersectObjects(octopus.heldBlocks)[0]?.object : undefined
    if (held) return { service: octopus.heldBlocks.indexOf(held as (typeof octopus.heldBlocks)[number]) }
    const { origin, direction } = raycaster.ray
    const isSolid = (...cell: Vec3) => terrain.grid.get(...cell) > 0 || placedBlocks.has(...cell)
    return { block: findBlockOnRay(origin.toArray(), direction.toArray(), isSolid) }
  }

  function handleClick(event: MouseEvent) {
    const { service, block } = pointAt(event)
    if (service !== undefined) onServicePick(service)
    if (block) onBlockCountChange(placedBlocks.toggle(block))
    needsFrame = true
  }

  function handlePointerMove(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    target.leanX = (event.clientX / innerWidth) * 2 - 1
    target.leanY = 1 - (event.clientY / innerHeight) * 2
    const { service, block } = pointAt(event)
    outline.visible = Boolean(block)
    if (block) outline.position.set(...block.cell).addScalar(0.5)
    document.body.style.cursor = block || service !== undefined ? 'pointer' : ''
    needsFrame = true
  }

  const { signal } = listeners
  addEventListener('resize', resize, { signal })
  addEventListener('click', handleClick, { signal })
  addEventListener('pointermove', handlePointerMove, { signal })
  resize()
  animationFrame = requestAnimationFrame(renderFrame)

  return {
    setScroll(view, websiteProgress) {
      target.view = view
      target.website = websiteProgress
      needsFrame = true
    },
    setSelectedService(index) {
      selectedService = index
      needsFrame = true
    },
    setMoving(next) {
      isMoving = next
      needsFrame = true
    },
    dispose() {
      cancelAnimationFrame(animationFrame)
      listeners.abort()
      document.body.style.cursor = ''
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return
        object.geometry.dispose()
        for (const material of [object.material].flat()) material.dispose()
      })
      renderer.dispose()
    },
  }
}
