import subsonic from '../subsonic'

export const TOP_SONGS = 10

// The popular songs of the artist that are in the library, filled up with the ones the user plays most.
export const loadTopSongs = async (dataProvider, artist) => {
  const [popular, { data: played }] = await Promise.all([
    // Without an answer from the music service the user's own songs are still shown
    subsonic
      .getTopSongs(artist.name, TOP_SONGS)
      .then((res) => res.json['subsonic-response'].topSongs?.song || [])
      .catch(() => []),
    dataProvider.getList('song', {
      pagination: { page: 1, perPage: TOP_SONGS },
      sort: { field: 'play_count', order: 'DESC' },
      filter: { artists_id: artist.id, missing: false, hidden: false },
    }),
  ])
  const ids = [
    ...new Set([...popular, ...played].map((song) => song.id)),
  ].slice(0, TOP_SONGS)
  if (!ids.length) return []
  const { data } = await dataProvider.getMany('song', { ids })
  const byId = Object.fromEntries(data.map((song) => [song.id, song]))
  return ids.map((id) => byId[id]).filter((song) => song && !song.missing)
}
