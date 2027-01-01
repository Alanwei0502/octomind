'use client'

import { useEffect, useState } from 'react'
import { NAV_LINKS } from '@/content/navigation'
import { SECTIONS } from '@/content/sections'
import { BlockIcon } from './BlockIcon'
import { MotionToggle } from './MotionToggle'
import { useWorld } from './WorldProvider'

function jumpWithNumberKeys(event: KeyboardEvent) {
  const isTyping = event.target instanceof Element && event.target.closest('input, textarea')
  if (isTyping || event.metaKey || event.ctrlKey || event.altKey) return
  const section = SECTIONS[Number(event.key) - 1]
  if (section) document.getElementById(section.id)?.scrollIntoView()
}

export function SiteNav() {
  const { currentId } = useWorld()
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)

  useEffect(() => {
    addEventListener('keydown', jumpWithNumberKeys)
    return () => removeEventListener('keydown', jumpWithNumberKeys)
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    addEventListener('keydown', closeWithEscape)
    return () => removeEventListener('keydown', closeWithEscape)
  }, [isOpen])

  return (
    <>
      <div className="site-menu" id="site-menu" data-open={isOpen}>
        <nav aria-label="主選單">
          {NAV_LINKS.map(({ id, label, block }) => (
            <a key={id} href={`#${id}`} aria-current={id === currentId ? 'location' : undefined} onClick={close}>
              <BlockIcon {...block} />
              {label}
            </a>
          ))}
        </nav>
      </div>
      <MotionToggle />
      <a className="plate button button-red header-contact" href="#contact" onClick={close}>
        聯絡我們
      </a>
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls="site-menu"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '關閉' : '選單'}
      </button>
    </>
  )
}
