import {
  BackSide,
  BoxGeometry,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  ShaderMaterial,
  SphereGeometry,
  type Vector3,
} from 'three'
import { createBlockInstances, placeInstance } from './blockMesh'
import { randomAt, type Vec3 } from './math'

const STAR_COUNT = 420
const STAR_DISTANCE = 560
const CLOUD_COUNT = 15
const PUFFS_PER_CLOUD = 4
const CLOUD_DRIFT_RANGE = 60

function createDome() {
  const colors = { high: new Color(), low: new Color() }
  const mesh = new Mesh(
    new SphereGeometry(600, 24, 16),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { high: { value: colors.high }, low: { value: colors.low } },
      vertexShader: `
        varying vec3 vDirection;
        void main() {
          vDirection = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        varying vec3 vDirection;
        uniform vec3 high, low;
        void main() {
          float height = clamp(normalize(vDirection).y * 1.9, 0., 1.);
          gl_FragColor = vec4(mix(low, high, floor(pow(height, .8) * 14.) / 14.), 1.);
        }`,
    }),
  )
  mesh.renderOrder = -2
  return { mesh, colors }
}

function createStars() {
  const positions = Array.from({ length: STAR_COUNT }, (_, i) => {
    const angle = randomAt(i, 21) * 6.28
    const height = 0.06 + randomAt(i, 22) * 0.8
    const radius = Math.sqrt(1 - height * height)
    return [Math.cos(angle) * radius, height, Math.sin(angle) * radius].map((v) => v * STAR_DISTANCE)
  }).flat()
  return new Points(
    new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3)),
    new PointsMaterial({
      color: '#fff',
      size: 3.4,
      sizeAttenuation: false,
      transparent: true,
      fog: false,
      depthWrite: false,
    }),
  )
}

function createClouds() {
  const material = new MeshBasicMaterial({ transparent: true, opacity: 0.86, fog: false })
  const mesh = createBlockInstances(CLOUD_COUNT * PUFFS_PER_CLOUD, new BoxGeometry(1, 1, 1), material)
  mesh.castShadow = mesh.receiveShadow = false
  for (let cloud = 0; cloud < CLOUD_COUNT; cloud++) {
    const x = -90 + cloud * 21
    const y = 34 + randomAt(cloud, 31) * 12
    const z = -115 + randomAt(cloud, 32) * 55
    for (let puff = 0; puff < PUFFS_PER_CLOUD; puff++) {
      const position: Vec3 = [x + puff * 5 - 7, y, z + (randomAt(cloud, puff, 5) - 0.5) * 5]
      const size: Vec3 = [7 + randomAt(cloud, puff, 6) * 6, puff === 1 ? 4.4 : 2.4, 6 + randomAt(cloud, puff, 7) * 5]
      placeInstance(mesh, cloud * PUFFS_PER_CLOUD + puff, position, size)
    }
  }
  return { mesh, color: material.color }
}

export function createSky() {
  const dome = createDome()
  const stars = createStars()
  const clouds = createClouds()
  const createSquare = (size: number, opacity: number) =>
    new Mesh(
      new PlaneGeometry(size, size),
      new MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, opacity }),
    )
  const sun = createSquare(34, 1)
  const halo = createSquare(50, 0.28)
  sun.renderOrder = halo.renderOrder = -1
  const group = new Group().add(dome.mesh, stars, halo, sun, clouds.mesh)

  return {
    group,
    colors: { ...dome.colors, sun: sun.material.color, cloud: clouds.color },
    update({
      camera,
      sunPosition,
      stars: starlight,
      time,
    }: {
      camera: Vector3
      sunPosition: Vec3
      stars: number
      time: number
    }) {
      dome.mesh.position.copy(camera)
      stars.position.copy(camera)
      stars.material.opacity = starlight
      stars.visible = starlight > 0
      sun.position.set(...sunPosition).add(camera)
      halo.position.copy(sun.position)
      halo.material.color.copy(sun.material.color)
      sun.lookAt(camera)
      halo.lookAt(camera)
      clouds.mesh.position.x = (time * 0.9) % CLOUD_DRIFT_RANGE
    },
  }
}
