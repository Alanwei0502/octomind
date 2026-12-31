import { Group, Mesh, MeshLambertMaterial } from 'three'
import { BLOCK } from './blocks'
import { createVoxelMesh, solidBlockMaterial, unitBlock } from './blockMesh'
import { fract, lerp } from './math'
import type { Terrain } from './terrain'
import { VoxelModel } from './voxelGrid'

const SCALE = 0.36

const ROUTES = [
  { from: [52, -9], to: [74, -9], speed: 0.085, cargo: '#ffffff' },
  { from: [74, -13], to: [54, -13], speed: 0.07, cargo: '#f2c14e' },
  { from: [60, -6], to: [70, -7], speed: 0.1, cargo: '#6fb1c9' },
  { from: [100, -5], to: [117, -5], speed: 0.06, cargo: '#d8ae6e' },
  { from: [-12, -20], to: [-3, -19], speed: 0.08, cargo: '#f2c14e' },
  { from: [148, -9], to: [158, -8], speed: 0.05, cargo: '#ffd98a' },
]

const LEGS = [
  [0, 0],
  [2, 0],
  [5, 1],
  [0, 4],
  [3, 4],
  [5, 3],
]

function createHelperGeometry() {
  const model = new VoxelModel()
  for (let x = 0; x < 6; x++)
    for (let y = 2; y < 7; y++)
      for (let z = 0; z < 5; z++) {
        const edges = Number(x === 0 || x === 5) + Number(z === 0 || z === 4) + Number(y === 6)
        if (edges < 2) model.set(x, y, z, y === 6 ? BLOCK.octopusLight : BLOCK.octopus)
      }
  for (const [x, z] of LEGS) {
    model.set(x, 0, z, BLOCK.octopusDark)
    model.set(x, 1, z, BLOCK.octopus)
  }
  for (const x of [1, 4]) {
    model.set(x, 4, 5, BLOCK.white)
    model.set(x, 3, 5, BLOCK.ink)
  }
  return createVoxelMesh(model).geometry.translate(-3, 0, -2.5)
}

export function createHelpers(terrain: Terrain) {
  const geometry = createHelperGeometry()
  const helpers = ROUTES.map((route) => {
    const mesh = new Mesh(geometry, solidBlockMaterial)
    const cargo = new Mesh(unitBlock, new MeshLambertMaterial({ color: route.cargo }))
    mesh.castShadow = cargo.castShadow = true
    cargo.scale.setScalar(3.4)
    cargo.position.y = 9
    mesh.add(cargo)
    return { ...route, mesh }
  })

  return {
    group: new Group().add(...helpers.map(({ mesh }) => mesh)),
    update(time: number) {
      helpers.forEach(({ from, to, speed, mesh }, i) => {
        const lap = fract(time * speed + i * 0.37) * 2
        const isOutbound = lap < 1
        const progress = isOutbound ? lap : 2 - lap
        const x = lerp(from[0], to[0], progress)
        const z = lerp(from[1], to[1], progress)
        const hop = Math.abs(Math.sin(time * 5 + i))
        const ground = Math.max(terrain.topAt(Math.floor(x), Math.floor(z)), 1)
        const isHeadingRight = to[0] > from[0] === isOutbound
        mesh.position.set(x, ground + 1 + hop * 0.55, z)
        mesh.rotation.y = isHeadingRight ? 0.45 : -0.45
        mesh.scale.set(SCALE, SCALE * (0.92 + hop * 0.12), SCALE)
      })
    },
  }
}
