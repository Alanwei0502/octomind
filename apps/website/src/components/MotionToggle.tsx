'use client'

import { useWorld } from './WorldProvider'

export function MotionToggle() {
  const { isMoving, toggleMotion } = useWorld()
  return (
    <button className="plate motion-toggle" type="button" onClick={toggleMotion}>
      {isMoving ? '暫停動畫' : '播放動畫'}
    </button>
  )
}
