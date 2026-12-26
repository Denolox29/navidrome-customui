import { describe, expect, it } from 'vitest'
import { activeLine, parseLyrics } from './lyrics'

describe('lyrics', () => {
  it('prefers synced lyrics and applies the offset', () => {
    const { synced, lines } = parseLyrics([
      { synced: false, line: [{ value: 'plain' }] },
      { synced: true, offset: 500, line: [{ start: 2000, value: 'a' }] },
    ])
    expect(synced).toBe(true)
    expect(lines).toEqual([{ start: 1.5, value: 'a' }])
  })

  it('has no lines when the song has no lyrics', () => {
    expect(parseLyrics(undefined).lines).toEqual([])
  })

  it('finds the line that is sung now', () => {
    const lines = [{ start: 1 }, { start: 5 }]
    expect(activeLine(lines, 0)).toBe(-1)
    expect(activeLine(lines, 4.9)).toBe(0)
    expect(activeLine(lines, 60)).toBe(1)
  })
})
