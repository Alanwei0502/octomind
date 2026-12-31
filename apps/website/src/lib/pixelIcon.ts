export const ICON_SIZE = 13
const MARGIN = 2

export const pixelPath = (icon: string[]) =>
  icon
    .flatMap((line, y) => [...line].map((pixel, x) => (pixel === '#' ? `M${x + MARGIN} ${y + MARGIN}h1v1h-1z` : '')))
    .join('')

export function drawPixelIcon(icon: string[], color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = ICON_SIZE
  const context = canvas.getContext('2d')!
  const paint = (fill: string, ...area: [number, number, number, number]) => {
    context.fillStyle = fill
    context.fillRect(...area)
  }
  const edge = ICON_SIZE - 1
  paint(color, 0, 0, ICON_SIZE, ICON_SIZE)
  paint('#ffffff38', 0, 0, ICON_SIZE, 1)
  paint('#ffffff38', 0, 0, 1, ICON_SIZE)
  paint('#00000030', 0, edge, ICON_SIZE, 1)
  paint('#00000030', edge, 0, 1, ICON_SIZE)
  context.fillStyle = '#fff'
  context.fill(new Path2D(pixelPath(icon)))
  return canvas
}
