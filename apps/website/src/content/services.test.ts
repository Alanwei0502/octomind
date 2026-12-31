import { expect, it } from 'vitest'
import { SERVICES } from './services'

const ICON_LINES = 9

it('gives each of the eight arms a service with a square icon', () => {
  expect(SERVICES).toHaveLength(8)
  for (const { name, icon } of SERVICES) {
    expect(icon, name).toHaveLength(ICON_LINES)
    expect(
      icon.every((line) => line.length === ICON_LINES),
      name,
    ).toBe(true)
  }
})
