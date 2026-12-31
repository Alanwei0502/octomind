import { Group } from 'three'
import { BLOCK } from './blocks'
import { createVoxelMesh } from './blockMesh'
import { VoxelModel } from './voxelGrid'

const MOORINGS = [
  { x: 127, z: 6, scale: 0.5 },
  { x: 134, z: -2, scale: 0.5 },
  { x: 26, z: 2, scale: 0.5 },
]

function createBoatModel() {
  const model = new VoxelModel()
  for (let x = -4; x <= 4; x++)
    for (let z = -2; z <= 2; z++) {
      const spread = Math.abs(x) + Math.abs(z)
      if (spread > 5) continue
      model.set(x, 0, z, BLOCK.wood)
      if (spread > 3 || Math.abs(z) === 2) model.set(x, 1, z, BLOCK.white)
    }
  for (let y = 1; y < 9; y++) model.set(0, y, 0, BLOCK.wood)
  for (let y = 3; y < 9; y++) for (let x = 1; x < 10 - y; x++) model.set(x, y, 0, y === 5 ? BLOCK.red : BLOCK.white)
  return model
}

export function createBoats() {
  const original = createVoxelMesh(createBoatModel())
  const boats = MOORINGS.map(({ x, z, scale }) => {
    const boat = original.clone()
    boat.scale.setScalar(scale)
    boat.position.set(x, 1, z)
    return boat
  })
  return {
    group: new Group().add(...boats),
    update(time: number) {
      boats.forEach((boat, i) => {
        boat.position.y = 1 + Math.sin(time * 1.2 + i) * 0.15
        boat.rotation.y = 0.4 + Math.sin(time * 0.3 + i * 2) * 0.3
        boat.rotation.x = Math.sin(time * 0.9 + i) * 0.05
      })
    },
  }
}
