'use client'

import { useEffect } from 'react'
import { SECTIONS } from '@/content/sections'
import { useWorld } from './WorldProvider'

function BlockIcon({ top, left, right }: { top: string; left: string; right: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill={top} d="M16 2 29 9 16 16 3 9z" />
      <path fill={left} d="M3 9l13 7v14L3 23z" />
      <path fill={right} d="M29 9l-13 7v14l13-7z" />
      <path fill="#fff5" d="M16 5l4 2-4 2-4-2zM6 14l3 2v3l-3-2z" />
    </svg>
  )
}

function jumpWithNumberKeys(event: KeyboardEvent) {
  const isTyping = event.target instanceof Element && event.target.closest('input, textarea')
  if (isTyping || event.metaKey || event.ctrlKey || event.altKey) return
  const section = SECTIONS[Number(event.key) - 1]
  if (section) document.getElementById(section.id)?.scrollIntoView()
}

export function BlockNav() {
  const { activeSection } = useWorld()

  useEffect(() => {
    addEventListener('keydown', jumpWithNumberKeys)
    return () => removeEventListener('keydown', jumpWithNumberKeys)
  }, [])

  return (
    <nav className="plate block-nav" aria-label="主選單">
      {SECTIONS.map(({ id, label, block }, index) => (
        <a key={id} href={`#${id}`} aria-current={index === activeSection ? 'location' : undefined}>
          <BlockIcon {...block} />
          {label}
        </a>
      ))}
    </nav>
  )
}
