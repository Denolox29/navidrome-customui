// Turns the answer of getLyricsBySongId into lines, with their start in seconds when synced
export const parseLyrics = (list = []) => {
  const lyrics = list.find((l) => l.synced) || list[0]
  if (!lyrics) {
    return { synced: false, lines: [] }
  }
  return {
    synced: lyrics.synced,
    lines: (lyrics.line || []).map(({ start = 0, value }) => ({
      // A positive offset makes the lyrics appear sooner
      start: Math.max(0, start - (lyrics.offset || 0)) / 1000,
      value,
    })),
  }
}

export const activeLine = (lines, time) => {
  let active = -1
  lines.forEach((line, index) => {
    if (line.start <= time) active = index
  })
  return active
}
