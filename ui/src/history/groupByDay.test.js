import { describe, expect, it } from 'vitest'
import { groupByDay } from './groupByDay'

const at = (...args) => ({ submissionTime: new Date(...args).getTime() / 1000 })

describe('groupByDay', () => {
  it('splits at midnight and names today, yesterday and older days', () => {
    const now = new Date(2026, 11, 26, 0, 30)
    const groups = groupByDay(
      [
        at(2026, 11, 26, 0, 10),
        at(2026, 11, 25, 23, 50),
        at(2026, 11, 25, 8, 0),
        at(2026, 11, 20, 12, 0),
        at(2025, 11, 20, 12, 0),
      ],
      'de',
      now,
    )
    expect(groups.map((g) => [g.label, g.plays.length])).toEqual([
      ['Heute', 1],
      ['Gestern', 2],
      ['Sonntag, 20. Dezember', 1],
      ['Samstag, 20. Dezember 2025', 1],
    ])
  })
})
