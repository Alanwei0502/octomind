import { PerspectiveCamera, Vector3 } from 'three'
import { clamp, lerp } from './math'
import { betweenScenes, SHOTS } from './scenes'

interface CameraFrame {
  view: number
  width: number
  height: number
  isStacked: boolean
  leanX: number
  leanY: number
}

export function createCameraRig() {
  const camera = new PerspectiveCamera(36, 1, 1, 700)
  const look = new Vector3()

  return {
    camera,
    look,
    update({ view, width, height, isStacked, leanX, leanY }: CameraFrame) {
      const { from, to, blend } = betweenScenes(SHOTS, view)
      const aspect = width / height
      const flightArc = Math.sin(Math.PI * blend)
      look.copy(from.look).lerp(to.look, blend)
      camera.position.copy(from.eye).lerp(to.eye, blend)
      camera.position.y += flightArc * 5
      camera.position.z += flightArc * 6

      const stackedReach = lerp(from.stackedReach, to.stackedReach, blend) * clamp(0.52 / aspect, 0.85, 1.3)
      const besideReach = clamp(1.5 / aspect, 1, 1.5) * lerp(1.28, 1, clamp((width - 760) / 460))
      camera.position
        .sub(look)
        .multiplyScalar(isStacked ? stackedReach : besideReach)
        .add(look)
      camera.position.x += leanX * 2.4
      camera.position.y = Math.max(3, camera.position.y + leanY * 1.4)
      camera.lookAt(look)

      const sideShift = lerp(from.textSide * from.sideShift, to.textSide * to.sideShift, blend)
      const stackedShift = lerp(from.stackedShift, to.stackedShift, blend)
      camera.aspect = aspect
      camera.setViewOffset(
        width,
        height,
        isStacked ? 0 : -sideShift * width,
        isStacked ? stackedShift * height : 0,
        width,
        height,
      )
    },
  }
}
