import { describe, it, expect } from 'vitest'
import {
  SAMPLE_TIME_DATA,
  SAMPLE_BAR_DATA,
  SAMPLE_PIE_DATA,
  SAMPLE_FUNNEL_DATA,
  SAMPLE_TABLE_DATA,
  SAMPLE_TABLE_COLUMNS,
} from './sample-data'

describe('sample data', () => {
  it('SAMPLE_TIME_DATA has entries with expected keys', () => {
    expect(SAMPLE_TIME_DATA.length).toBeGreaterThan(0)
    const first = SAMPLE_TIME_DATA[0]
    expect(first).toHaveProperty('date')
    expect(first).toHaveProperty('value')
    expect(first).toHaveProperty('revenue')
  })

  it('SAMPLE_BAR_DATA has entries with category and sales', () => {
    expect(SAMPLE_BAR_DATA.length).toBeGreaterThan(0)
    expect(SAMPLE_BAR_DATA[0]).toHaveProperty('category')
    expect(SAMPLE_BAR_DATA[0]).toHaveProperty('sales')
  })

  it('SAMPLE_PIE_DATA entries have name and value', () => {
    expect(SAMPLE_PIE_DATA.length).toBe(4)
    SAMPLE_PIE_DATA.forEach((item) => {
      expect(item).toHaveProperty('name')
      expect(item).toHaveProperty('value')
      expect(typeof item.value).toBe('number')
    })
  })

  it('SAMPLE_FUNNEL_DATA values decrease', () => {
    for (let i = 1; i < SAMPLE_FUNNEL_DATA.length; i++) {
      expect(SAMPLE_FUNNEL_DATA[i].value).toBeLessThan(SAMPLE_FUNNEL_DATA[i - 1].value)
    }
  })

  it('SAMPLE_TABLE_DATA has 12 rows', () => {
    expect(SAMPLE_TABLE_DATA).toHaveLength(12)
  })

  it('SAMPLE_TABLE_COLUMNS has 5 columns', () => {
    expect(SAMPLE_TABLE_COLUMNS).toHaveLength(5)
    SAMPLE_TABLE_COLUMNS.forEach((col) => {
      expect(col).toHaveProperty('key')
      expect(col).toHaveProperty('label')
    })
  })
})
