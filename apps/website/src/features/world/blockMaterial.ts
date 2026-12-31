import { MeshDepthMaterial, MeshLambertMaterial, type WebGLProgramParametersWithUniforms } from 'three'

export const sharedUniforms = {
  time: { value: 0 },
  build: { value: 0 },
  night: { value: 0 },
}

const VERTEX_DECLARATIONS = `
attribute vec3 cell;
attribute vec2 traits;
uniform float build;
varying vec3 vBlockPosition;
varying vec3 vBlockNormal;
varying vec2 vTraits;
`

const PASS_TO_FRAGMENT = `
vBlockPosition = position;
vBlockNormal = normal;
vTraits = traits;
`

const DROP_INTO_PLACE = `
float delay = clamp(length(cell.xz) / 62., 0., 1.) * .55
  + fract(sin(dot(cell, vec3(12.98, 78.2, 37.7))) * 4375.5) * .16
  + max(cell.y, 0.) * .009;
float grow = clamp((build - delay) / .2, 0., 1.);
float landed = 1. - pow(1. - grow, 3.);
transformed = cell + (transformed - cell) * landed;
transformed.y += (1. - landed) * 13.;
`

const FRAGMENT_DECLARATIONS = `
uniform float night;
varying vec3 vBlockPosition;
varying vec3 vBlockNormal;
varying vec2 vTraits;
float pixelRandom(vec3 p) {
  p = fract(p * vec3(.1031, .1130, .0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
`

const PIXEL_TEXTURE = `
vec3 pixel = floor(vBlockPosition * 8. - vBlockNormal * .5 + .001);
float detail = 1. - smoothstep(.35, 1.1, length(fwidth(vBlockPosition * 8.)));
if (vTraits.x > .5 && abs(vBlockNormal.y) < .5) {
  float edge = .72 - .25 * pixelRandom(vec3(pixel.x + 300., 7., pixel.z + 300.)) * detail;
  if (fract(vBlockPosition.y) > edge) diffuseColor.rgb = vec3(.53, .67, .34);
}
diffuseColor.rgb *= 1. + (pixelRandom(pixel + 200.) - .5) * .17 * detail;
`

const NIGHT_GLOW = `
gl_FragColor.rgb = mix(gl_FragColor.rgb, diffuseColor.rgb * 1.12, vTraits.y * night);
`

const after = (chunk: string, code: string) => [chunk, `${chunk}\n${code}`] as const
const before = (chunk: string, code: string) => [chunk, `${code}\n${chunk}`] as const

function shareUniforms(shader: WebGLProgramParametersWithUniforms) {
  Object.assign(shader.uniforms, sharedUniforms)
}

export function createBlockMaterial({ dropsIn = false } = {}) {
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    shareUniforms(shader)
    shader.vertexShader =
      VERTEX_DECLARATIONS +
      shader.vertexShader.replace(
        ...after('#include <begin_vertex>', PASS_TO_FRAGMENT + (dropsIn ? DROP_INTO_PLACE : '')),
      )
    shader.fragmentShader =
      FRAGMENT_DECLARATIONS +
      shader.fragmentShader
        .replace(...after('#include <color_fragment>', PIXEL_TEXTURE))
        .replace(...before('#include <fog_fragment>', NIGHT_GLOW))
  }
  material.customProgramCacheKey = () => `block-${dropsIn}`
  return material
}

export function createDropInDepthMaterial() {
  const material = new MeshDepthMaterial()
  material.onBeforeCompile = (shader) => {
    shareUniforms(shader)
    shader.vertexShader = `attribute vec3 cell;\nuniform float build;\n${shader.vertexShader.replace(
      ...after('#include <begin_vertex>', DROP_INTO_PLACE),
    )}`
  }
  material.customProgramCacheKey = () => 'block-depth'
  return material
}
