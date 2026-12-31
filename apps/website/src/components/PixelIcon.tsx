import { ICON_SIZE, pixelPath } from '@/lib/pixelIcon'

export function PixelIcon({ icon, color }: { icon: string[]; color: string }) {
  const edge = ICON_SIZE - 1
  return (
    <svg
      className="pixel-icon"
      viewBox={`0 0 ${ICON_SIZE} ${ICON_SIZE}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect width={ICON_SIZE} height={ICON_SIZE} fill={color} />
      <path d={`M0 0h${ICON_SIZE}v1H1v${edge}H0z`} fill="#ffffff38" />
      <path d={`M0 ${edge}h${edge}V0h1v${ICON_SIZE}H0z`} fill="#00000030" />
      <path d={pixelPath(icon)} fill="#fff" />
    </svg>
  )
}
