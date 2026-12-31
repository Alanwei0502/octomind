'use client'

import { useWorld } from './WorldProvider'

export function BlockTip() {
  const { placedBlocks } = useWorld()
  return (
    <p className="tip">
      {placedBlocks > 0 ? `已經放了 ${placedBlocks} 塊，再點一次方塊就能收回` : '點一下島上的地面，可以放方塊'}
    </p>
  )
}
