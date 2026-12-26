import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useDataProvider } from 'react-admin'
import { addTracks } from '../actions'
import { processSongsForPlayback } from '../common/playbackActions'
import subsonic from '../subsonic'

export const AUTOPLAY_SIMILAR = 'similar'
export const AUTOPLAY_RANDOM = 'random'
export const AUTOPLAY_OFF = 'off'

const SONGS_TO_ADD = 20

const similarSongs = (trackId) =>
  subsonic
    .getSimilarSongs2(trackId)
    .then((res) => res.json['subsonic-response'].similarSongs2?.song || [])
    // The random songs take over
    .catch(() => [])

const randomSongs = (dataProvider, perPage) =>
  dataProvider
    .getList('song', {
      pagination: { page: 1, perPage },
      sort: { field: 'random', order: 'ASC' },
      filter: { missing: false, hidden: false },
    })
    .then(({ data }) => data)

// Whether nothing would follow the current song. A repeated queue never ends, a shuffled one only
// has nothing else to play when it is a single song.
const isLastSong = ({ queue, current, mode }) => {
  if (!current?.uuid || current.isRadio) return false
  if (mode === 'orderLoop' || mode === 'singleLoop') return false
  if (mode === 'shufflePlay') return queue.length === 1
  return queue[queue.length - 1]?.uuid === current.uuid
}

// Adds songs to the queue as soon as its last song starts, so the music goes on without a gap.
export const useAutoplay = () => {
  const dispatch = useDispatch()
  const dataProvider = useDataProvider()
  const player = useSelector((state) => state.player)
  const autoplay = useSelector(
    (state) => state.settings.autoplay || AUTOPLAY_SIMILAR,
  )
  const queueRef = useRef(player.queue)
  queueRef.current = player.queue

  const lastUuid = isLastSong(player) ? player.current.uuid : null

  useEffect(() => {
    if (!lastUuid || autoplay === AUTOPLAY_OFF) return undefined
    let active = true
    const { trackId } = queueRef.current.find((t) => t.uuid === lastUuid) || {}

    const load = async () => {
      const queued = new Set(queueRef.current.map((track) => track.trackId))
      const unheard = (songs) =>
        songs.filter((song) => !queued.has(song.id)).slice(0, SONGS_TO_ADD)

      let songs = []
      if (autoplay === AUTOPLAY_SIMILAR) {
        songs = unheard(await similarSongs(trackId))
      }
      if (active && !songs.length) {
        // Enough to have some left when all songs of the queue are among them
        songs = unheard(
          await randomSongs(dataProvider, SONGS_TO_ADD + queued.size),
        )
      }
      if (active && songs.length) {
        const { songData, ids } = processSongsForPlayback(songs)
        dispatch(addTracks(songData, ids))
      }
    }
    load().catch((e) => {
      // eslint-disable-next-line no-console
      console.error('Could not add songs to the queue:', e)
    })
    return () => {
      active = false
    }
  }, [lastUuid, autoplay, dataProvider, dispatch])
}
