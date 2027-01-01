'use client'

import { useWorld } from './WorldProvider'

const PAUSE_SHAPE = 'M6 4h4v16H6zM14 4h4v16h-4z'
const PLAY_SHAPE = 'M6 4h4v2h4v4h4v4h-4v4h-4v2H6z'

export function MotionToggle() {
  const { isMoving, toggleMotion } = useWorld()
  const label = isMoving ? '暫停動畫' : '播放動畫'
  return (
    <button className="motion-toggle" type="button" aria-label={label} title={label} onClick={toggleMotion}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d={isMoving ? PAUSE_SHAPE : PLAY_SHAPE} />
      </svg>
    </button>
  )
}
