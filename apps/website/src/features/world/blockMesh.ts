import {
  BoxGeometry,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedMesh,
  Mesh,
  Object3D,
  type BufferGeometry,
  type Material,
} from 'three'
import { createBlockGeometry } from './blockGeometry'
import { createBlockMaterial } from './blockMaterial'
import type { Vec3 } from './math'
import type { VoxelGrid, VoxelModel } from './voxelGrid'

const BOX_VERTICES = 24

export function createUnitBlock(glow = 0) {
  const geometry = new BoxGeometry(1, 1, 1)
  const traits = Array.from({ length: BOX_VERTICES }, () => [0, glow]).flat()
  geometry.setAttribute('traits', new Float32BufferAttribute(traits, 2))
  geometry.setAttribute('color', new Float32BufferAttribute(new Array(BOX_VERTICES * 3).fill(1), 3))
  return geometry
}

export const unitBlock = createUnitBlock()
export const solidBlockMaterial = createBlockMaterial()

export function createVoxelMesh(voxels: VoxelGrid | VoxelModel, material: Material = solidBlockMaterial) {
  const mesh = new Mesh(createBlockGeometry(voxels.get, voxels.min, voxels.max), material)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

export function createBlockInstances(
  count: number,
  geometry: BufferGeometry = unitBlock,
  material: Material = solidBlockMaterial,
) {
  const mesh = new InstancedMesh(geometry, material, count)
  mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3)
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  return mesh
}

const placeholder = new Object3D()

export function placeInstance(mesh: InstancedMesh, index: number, position: Vec3, size: Vec3 | number) {
  placeholder.position.set(...position)
  if (typeof size === 'number') placeholder.scale.setScalar(size)
  else placeholder.scale.set(...size)
  placeholder.updateMatrix()
  mesh.setMatrixAt(index, placeholder.matrix)
}
