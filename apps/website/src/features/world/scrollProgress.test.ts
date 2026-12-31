import { describe, expect, it } from 'vitest'
import { measureScroll } from './scrollProgress'

const VIEWPORT = 1000
const HEIGHTS = [1000, 1900, 2900, 1500, 1200]
const WEBSITE = 2

function sectionsAt(scrollY: number) {
  let top = -scrollY
  return HEIGHTS.map((height) => {
    const bounds = { top, bottom: top + height }
    top += height
    return bounds
  })
}

const measureAt = (scrollY: number) => measureScroll(sectionsAt(scrollY), WEBSITE, VIEWPORT)

describe('measureScroll', () => {
  it('starts at the first scene with an empty website', () => {
    expect(measureAt(0)).toEqual({ view: 0, website: 0 })
  })

  it('moves halfway when the next section covers half the screen', () => {
    expect(measureAt(500).view).toBeCloseTo(0.5)
  })

  it('holds the scene while a tall section stays pinned', () => {
    expect(measureAt(1000).view).toBe(1)
    expect(measureAt(1900).view).toBe(1)
  })

  it('finishes the website before leaving its section', () => {
    expect(measureAt(2900 + 1900).website).toBe(1)
  })

  it('ends at the last scene', () => {
    expect(measureAt(7300)).toEqual({ view: 4, website: 1 })
  })
})
