import { describe, it, expect } from 'vitest'
import { DEFAULT_COLORS, COLOR_SCHEMES } from './widget-config'

describe('widget-config constants', () => {
  it('DEFAULT_COLORS has 10 colors', () => {
    expect(DEFAULT_COLORS).toHaveLength(10)
  })

  it('DEFAULT_COLORS starts with primary blue', () => {
    expect(DEFAULT_COLORS[0]).toBe('#3B82F6')
  })

  it('COLOR_SCHEMES has expected keys', () => {
    expect(Object.keys(COLOR_SCHEMES)).toEqual(
      expect.arrayContaining(['blue', 'green', 'purple', 'orange', 'rainbow'])
    )
  })

  it('each color scheme has 5 colors', () => {
    Object.values(COLOR_SCHEMES).forEach((scheme) => {
      expect(scheme).toHaveLength(5)
    })
  })
})
