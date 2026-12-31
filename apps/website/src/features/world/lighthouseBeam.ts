import { AdditiveBlending, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three'
import { LIGHTHOUSE } from './buildings'

export function createLighthouseBeam() {
  const material = new MeshBasicMaterial({
    color: '#ffe3a0',
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    fog: false,
  })
  const group = new Group()
  for (const side of [1, -1]) {
    const cone = new Mesh(new CylinderGeometry(0.9, 5, 52, 4, 1, true), material)
    cone.rotation.z = (side * Math.PI) / 2
    cone.position.x = side * 27
    group.add(cone)
  }
  group.position.set(LIGHTHOUSE.x + 0.5, 24.5, LIGHTHOUSE.z + 0.5)
  return {
    group,
    update(time: number, brightness: number) {
      group.visible = brightness > 0
      group.rotation.y = 0.6 + time * 0.35
      material.opacity = brightness * 0.13
    },
  }
}
