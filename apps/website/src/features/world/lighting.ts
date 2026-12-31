import { Color, DirectionalLight, Group, HemisphereLight, PointLight, type Fog, type Vector3 } from 'three'
import { sharedUniforms } from './blockMaterial'
import { lerp, mixVec3, smoothstep } from './math'
import { betweenScenes, createAtmospheres } from './scenes'
import type { createSky } from './sky'
import type { createWater } from './water'

const WHITE = new Color('#fff')

interface LightingTargets {
  sky: ReturnType<typeof createSky>
  water: ReturnType<typeof createWater>
  fog: Fog
  shadowMapSize: number
}

export const nightAt = (view: number) => smoothstep((view - 2.1) / 1.2)
export const starlightAt = (view: number) => smoothstep(view - 2.9)

export function createLighting({ sky, water, fog, shadowMapSize }: LightingTargets) {
  const atmospheres = createAtmospheres()
  const ambient = new HemisphereLight()
  const sun = new DirectionalLight()
  const shopLamp = new PointLight('#ffc978', 0, 26, 0)
  const lighthouseLamp = new PointLight('#ffd58a', 0, 34, 0)
  shopLamp.position.set(108, 6, -4)
  lighthouseLamp.position.set(154, 12, -7)

  sun.castShadow = true
  sun.shadow.mapSize.set(shadowMapSize, shadowMapSize)
  sun.shadow.normalBias = 0.12
  sun.shadow.bias = -0.0008
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 44, bottom: -44, near: 1, far: 220 })

  return {
    group: new Group().add(ambient, sun, sun.target, shopLamp, lighthouseLamp),
    update(view: number, time: number, camera: Vector3, look: Vector3) {
      const { from, to, blend } = betweenScenes(atmospheres, view)
      const night = nightAt(view)
      const paint = (target: Color, key: keyof typeof from.colors) =>
        target.copy(from.colors[key]).lerp(to.colors[key], blend)

      paint(sky.colors.high, 'high')
      paint(sky.colors.low, 'low')
      paint(sky.colors.sun, 'sun')
      paint(sky.colors.cloud, 'cloud')
      paint(water.colors.deep, 'deep')
      paint(water.colors.shallow, 'shallow')
      paint(water.colors.glint, 'glint')
      paint(water.colors.haze, 'low')
      paint(fog.color, 'low')
      paint(sun.color, 'sunlight')
      paint(ambient.groundColor, 'ground')
      paint(ambient.color, 'low').lerp(WHITE, 0.55)

      sun.intensity = lerp(from.sunPower, to.sunPower, blend) * Math.PI
      ambient.intensity = lerp(from.skyPower, to.skyPower, blend) * Math.PI
      shopLamp.intensity = night * 1.9
      lighthouseLamp.intensity = night * 1.6
      sharedUniforms.night.value = night

      sun.target.position.set(Math.round(look.x), 0, Math.round(look.z + 4))
      sun.position
        .set(...mixVec3(from.lightFrom, to.lightFrom, blend))
        .multiplyScalar(1.5)
        .add(sun.target.position)
      sky.update({
        camera,
        sunPosition: mixVec3(from.sunPosition, to.sunPosition, blend),
        stars: starlightAt(view),
        time,
      })
    },
  }
}
