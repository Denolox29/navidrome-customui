const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const dayLabel = (date, locale, now = new Date()) => {
  // Rounded, as a day has 23 or 25 hours when the clocks change
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86400000)
  if (days < 2) {
    const label = new Intl.RelativeTimeFormat(locale, {
      numeric: 'auto',
    }).format(-days, 'day')
    return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1)
  }
  return date.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

// Splits plays, sorted by time, into [{ label, plays }]
export const groupByDay = (plays, locale, now) =>
  plays.reduce((groups, play) => {
    const label = dayLabel(new Date(play.submissionTime * 1000), locale, now)
    const last = groups[groups.length - 1]
    if (last?.label === label) {
      last.plays.push(play)
    } else {
      groups.push({ label, plays: [play] })
    }
    return groups
  }, [])
