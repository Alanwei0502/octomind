import { Color, DataTexture, LinearFilter, Mesh, PlaneGeometry, RGBAFormat, ShaderMaterial } from 'three'
import { sharedUniforms } from './blockMaterial'
import type { Terrain } from './terrain'

const SHORE_REACH = 8

function createShoreMap(terrain: Terrain) {
  const { min, size } = terrain.grid
  const [width, , depth] = size
  const pixels = new Uint8Array(width * depth * 4)
  for (let k = 0; k < depth; k++)
    for (let i = 0; i < width; i++) {
      let distance = SHORE_REACH
      for (let a = 1 - SHORE_REACH; a < SHORE_REACH; a++)
        for (let b = 1 - SHORE_REACH; b < SHORE_REACH; b++)
          if (terrain.topAt(i + min[0] + a, k + min[2] + b) >= 1) distance = Math.min(distance, Math.hypot(a, b))
      pixels[(k * width + i) * 4] = (distance / SHORE_REACH) * 255
    }
  const texture = new DataTexture(pixels, width, depth, RGBAFormat)
  texture.magFilter = texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

const VERTEX_SHADER = `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const FRAGMENT_SHADER = `
varying vec3 vWorld;
uniform float time;
uniform sampler2D shoreMap;
uniform vec2 mapOrigin, mapSize;
uniform vec3 deep, shallow, glint, haze;

float random(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float wave(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(random(i), random(i + vec2(1, 0)), f.x),
    mix(random(i + vec2(0, 1)), random(i + vec2(1, 1)), f.x),
    f.y
  );
}

void main() {
  vec2 p = (floor(vWorld.xz * 2.) + .5) / 2.;
  vec2 uv = (p - mapOrigin) / mapSize;
  bool isOffMap = uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.;
  float shore = isOffMap ? 1. : texture2D(shoreMap, uv).r;
  float distanceToCamera = distance(cameraPosition, vWorld);
  float detail = 1. - smoothstep(60., 150., distanceToCamera);

  float swell = wave(p * vec2(.16, .3) + vec2(time * .16, time * .1))
    + wave(p * vec2(.4, .7) - vec2(time * .22, 0.)) * .5;
  float depth = floor(clamp(shore * 1.15 + (swell - .75) * .22, 0., 1.) * 6.) / 6.;
  float foam = step(shore * 8., 1.35 + sin(time * .9 + wave(p * .5) * 6.) * .4)
    * step(.25, wave(p * 1.3 + time * .2));
  float sparkle = step(.9965, random(p + floor(time * 1.6)));

  vec3 color = mix(shallow, deep, depth);
  color = mix(color, glint, step(1.13, swell) * .22 * detail);
  color = mix(color, glint, foam * .85);
  color = mix(color, glint, sparkle * detail);
  color = mix(color, haze, smoothstep(75., 260., distanceToCamera));
  gl_FragColor = vec4(color, mix(.72, .93, depth));
}
`

export function createWater(terrain: Terrain) {
  const { min, size } = terrain.grid
  const colors = { deep: new Color(), shallow: new Color(), glint: new Color(), haze: new Color() }
  const material = new ShaderMaterial({
    transparent: true,
    uniforms: {
      time: sharedUniforms.time,
      shoreMap: { value: createShoreMap(terrain) },
      mapOrigin: { value: [min[0], min[2]] },
      mapSize: { value: [size[0], size[2]] },
      deep: { value: colors.deep },
      shallow: { value: colors.shallow },
      glint: { value: colors.glint },
      haze: { value: colors.haze },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  })
  const mesh = new Mesh(new PlaneGeometry(1400, 1000), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.82
  return { mesh, colors }
}
