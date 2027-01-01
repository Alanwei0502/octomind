export interface BlockColors {
  top: string
  left: string
  right: string
}

export function BlockIcon({ top, left, right }: BlockColors) {
  return (
    <svg className="block-icon" viewBox="0 0 32 32" aria-hidden="true">
      <path fill={top} d="M16 2 29 9 16 16 3 9z" />
      <path fill={left} d="M3 9l13 7v14L3 23z" />
      <path fill={right} d="M29 9l-13 7v14l13-7z" />
    </svg>
  )
}
