// Fields the editor offers, with the label key of the song resource
export const FIELDS = {
  rating: { type: 'number', label: 'rating' },
  loved: { type: 'boolean', label: 'starred' },
  affinity: { type: 'number', label: 'affinity' },
  playcount: { type: 'number', label: 'playCount' },
  lastplayed: { type: 'date', label: 'playDate' },
  dateadded: { type: 'date', label: 'createdAt' },
  title: { type: 'string', label: 'title' },
  artist: { type: 'string', label: 'artist' },
  albumartist: { type: 'string', label: 'albumArtist' },
  album: { type: 'string', label: 'album' },
  genre: { type: 'string', label: 'genre' },
  year: { type: 'number', label: 'year' },
  duration: { type: 'number', label: 'duration' },
  bpm: { type: 'number', label: 'bpm' },
}

export const OPERATORS = {
  number: ['is', 'isNot', 'gt', 'lt', 'inTheRange'],
  string: ['contains', 'notContains', 'is', 'isNot', 'startsWith', 'endsWith'],
  boolean: ['is'],
  date: ['inTheLast', 'notInTheLast', 'before', 'after'],
}

export const SORTS = [
  'random',
  '-affinity',
  'title',
  'artist',
  '-rating',
  '-playcount',
  '-dateadded',
  '-lastplayed',
  '-year',
]

export const PRESETS = {
  // Unheard songs whose genre or artist fits what the user rated, loved and played
  discover: {
    all: [
      { gt: { affinity: 0 } },
      { is: { playcount: 0 } },
      { is: { rating: 0 } },
    ],
    sort: '-affinity',
    limit: 50,
    refreshDelay: '1h',
  },
  topRated: {
    all: [{ gt: { rating: 3 } }],
    sort: '-rating',
    limit: 100,
  },
  rediscover: {
    all: [{ is: { loved: true } }, { notInTheLast: { lastplayed: 90 } }],
    sort: 'random',
    limit: 50,
  },
  mostPlayed: {
    all: [{ gt: { playcount: 0 } }],
    sort: '-playcount',
    limit: 100,
  },
  recentlyAdded: {
    all: [{ inTheLast: { dateadded: 30 } }],
    sort: '-dateadded',
    limit: 100,
  },
  neverPlayed: {
    all: [{ is: { playcount: 0 } }],
    sort: 'random',
    limit: 100,
  },
  unrated: {
    all: [{ is: { rating: 0 } }, { gt: { playcount: 0 } }],
    sort: '-playcount',
    limit: 100,
  },
}

export const isDays = (operator) =>
  operator === 'inTheLast' || operator === 'notInTheLast'

export const defaultValue = (type, operator) => {
  if (operator === 'inTheRange') return ['', '']
  if (type === 'boolean') return true
  return isDays(operator) ? 30 : ''
}

export const buildRule = (field, operator, value) => ({
  [operator]: { [field]: value },
})

// Returns null for a rule that the editor cannot show, such as a nested group
export const parseRule = (rule) => {
  const [operator, condition] = Object.entries(rule || {})[0] || []
  if (!condition || typeof condition !== 'object' || Array.isArray(condition)) {
    return null
  }
  const [name, value] = Object.entries(condition)[0] || []
  const field = name?.toLowerCase()
  const type = FIELDS[field]?.type
  if (!type || !OPERATORS[type].includes(operator)) return null
  if (Array.isArray(value) !== (operator === 'inTheRange')) return null
  return { field, type, operator, value }
}

export const getMatch = (rules) => (rules.any ? 'any' : 'all')

export const isEditable = (rules) =>
  (rules[getMatch(rules)] || []).every((rule) => parseRule(rule) !== null)

const isBlank = (value) =>
  value == null || (typeof value === 'string' && value.trim() === '')

// Used as a form validator: undefined when valid, or the key of the message
export const validateRules = (rules) => {
  if (!rules || !isEditable(rules)) return undefined
  const list = rules[getMatch(rules)] || []
  const complete = list.every((rule) =>
    [parseRule(rule).value].flat().every((value) => !isBlank(value)),
  )
  return list.length && complete
    ? undefined
    : 'resources.playlist.smart.incomplete'
}

// react-admin sends null for each key that was in the record and is gone from the form, but the
// server rejects rules that have both "all" and "any", even when one is null.
const dropNulls = (value) => {
  if (Array.isArray(value)) return value.map(dropNulls)
  if (value === null || typeof value !== 'object') return value
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => v != null)
      .map(([k, v]) => [k, dropNulls(v)]),
  )
}

export const cleanRules = (playlist) =>
  playlist.rules ? { ...playlist, rules: dropNulls(playlist.rules) } : playlist
