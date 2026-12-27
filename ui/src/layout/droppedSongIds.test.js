import { describe, expect, it, vi } from 'vitest'
import { droppedSongIds } from './droppedSongIds'

const song = (id, artistId) => ({
  id,
  participants: { albumartist: [{ id: artistId }] },
})

describe('droppedSongIds', () => {
  const getList = vi.fn().mockResolvedValue({
    data: [song('s1', 'ar1'), song('s2', 'ar2')],
  })
  const filter = () => getList.mock.lastCall[1].filter

  it('takes songs as they are', async () => {
    expect(await droppedSongIds({ getList }, { ids: ['x'] })).toEqual(['x'])
    expect(getList).not.toHaveBeenCalled()
  })

  it('finds the songs of albums and discs', async () => {
    expect(await droppedSongIds({ getList }, { albumIds: ['al1'] })).toEqual([
      's1',
      's2',
    ])
    expect(filter()).toEqual({ album_id: ['al1'], missing: false })
    await droppedSongIds(
      { getList },
      { discs: [{ albumId: 'al1', discNumber: 2 }] },
    )
    expect(filter()).toEqual({
      album_id: 'al1',
      disc_number: 2,
      missing: false,
    })
  })

  it('leaves out songs where the artist is only a guest', async () => {
    expect(await droppedSongIds({ getList }, { artistIds: ['ar1'] })).toEqual([
      's1',
    ])
  })
})
