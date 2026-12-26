import { beforeEach, describe, expect, it, vi } from 'vitest'
import subsonic from '../subsonic'
import { loadTopSongs } from './topSongs'

vi.mock('../subsonic', () => ({ default: { getTopSongs: vi.fn() } }))

const songs = (...ids) => ids.map((id) => ({ id }))
const artist = { id: 'ar1', name: 'Artist' }

describe('loadTopSongs', () => {
  const dataProvider = {
    getList: vi.fn(),
    // The server answers in its own order
    getMany: vi.fn(async (_, { ids }) => ({
      data: songs(...[...ids].reverse()),
    })),
  }
  const load = async () =>
    (await loadTopSongs(dataProvider, artist)).map((song) => song.id)

  beforeEach(() => {
    dataProvider.getList.mockResolvedValue({ data: songs('b', 'c') })
  })

  it('puts popular songs first and fills up with the most played ones', async () => {
    subsonic.getTopSongs.mockResolvedValue({
      json: { 'subsonic-response': { topSongs: { song: songs('a', 'b') } } },
    })
    expect(await load()).toEqual(['a', 'b', 'c'])
  })

  it('still shows the own songs when the music service fails', async () => {
    subsonic.getTopSongs.mockRejectedValue(new Error('offline'))
    expect(await load()).toEqual(['b', 'c'])
  })
})
