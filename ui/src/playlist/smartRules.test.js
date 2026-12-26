import { describe, expect, it } from 'vitest'
import {
  cleanRules,
  isEditable,
  parseRule,
  PRESETS,
  validateRules,
} from './smartRules'

describe('smartRules', () => {
  it.each(Object.entries(PRESETS))('can edit the preset %s', (_, rules) => {
    expect(isEditable(rules)).toBe(true)
    expect(validateRules(rules)).toBeUndefined()
  })

  it('reads a rule whatever the case of its field', () => {
    expect(parseRule({ gt: { playCount: 3 } })).toEqual({
      field: 'playcount',
      type: 'number',
      operator: 'gt',
      value: 3,
    })
  })

  it.each([
    [{ any: [{ is: { rating: 5 } }] }],
    [{ is: { mood: 'calm' } }],
    [{ inPlaylist: { id: '1' } }],
    [{ inTheRange: { lastplayed: ['2020-01-01', '2021-01-01'] } }],
  ])('leaves %j to the rules file', (rule) => {
    const rules = { all: [rule] }
    expect(isEditable(rules)).toBe(false)
    expect(validateRules(rules)).toBeUndefined()
  })

  it('rejects missing rules and values, but not 0 or false', () => {
    expect(validateRules({ all: [] })).toBeDefined()
    expect(validateRules({ all: [{ is: { title: ' ' } }] })).toBeDefined()
    expect(
      validateRules({ all: [{ inTheRange: { year: [1990, ''] } }] }),
    ).toBeDefined()
    expect(validateRules({ all: [{ is: { rating: 0 } }] })).toBeUndefined()
    expect(validateRules({ all: [{ is: { loved: false } }] })).toBeUndefined()
  })

  it('drops the nulls that react-admin adds for changed keys', () => {
    expect(
      cleanRules({
        name: 'x',
        comment: null,
        rules: {
          all: null,
          limit: null,
          any: [{ is: null, inTheRange: { year: [1990, 1999] } }],
        },
      }),
    ).toEqual({
      name: 'x',
      comment: null,
      rules: { any: [{ inTheRange: { year: [1990, 1999] } }] },
    })
  })
})
