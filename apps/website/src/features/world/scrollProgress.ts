import { clamp } from './math'

export interface SectionBounds {
  top: number
  bottom: number
}

export interface ScrollProgress {
  view: number
  website: number
}

export function measureScroll(sections: SectionBounds[], websiteIndex: number, viewportHeight: number): ScrollProgress {
  const view = sections.slice(1).reduce((sum, { top }) => sum + clamp(1 - top / viewportHeight), 0)
  const { top, bottom } = sections[websiteIndex]
  const buildDistance = bottom - top - viewportHeight * 1.15
  const website = clamp((viewportHeight * 0.35 - top) / buildDistance)
  return { view, website }
}
