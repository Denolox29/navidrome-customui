import React from 'react'
import { Provider } from 'react-redux'
import { renderHook } from '@testing-library/react-hooks'
import { combineReducers, legacy_createStore as createStore } from 'redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { playerReducer } from '../reducers/playerReducer'
import subsonic from '../subsonic'
import { useAutoplay } from './useAutoplay'

const { dataProvider } = vi.hoisted(() => ({
  dataProvider: { getList: vi.fn() },
}))
vi.mock('react-admin', () => ({ useDataProvider: () => dataProvider }))

const songs = (...ids) => ids.map((id) => ({ id, title: id }))
const similar = (...ids) =>
  vi.spyOn(subsonic, 'getSimilarSongs2').mockResolvedValue({
    json: { 'subsonic-response': { similarSongs2: { song: songs(...ids) } } },
  })

describe('useAutoplay', () => {
  // Plays song b of the queue a, b and returns the queue afterwards
  const play = async ({ autoplay, mode, uuid = 'b' } = {}) => {
    const queue = ['a', 'b'].map((id) => ({ uuid: id, trackId: id }))
    const store = createStore(
      combineReducers({
        player: playerReducer,
        settings: (state = {}) => state,
      }),
      { player: { queue, current: { uuid }, mode }, settings: { autoplay } },
    )
    renderHook(() => useAutoplay(), {
      wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
    })
    await new Promise((resolve) => setTimeout(resolve, 10))
    return store
      .getState()
      .player.queue.map((track) => track.trackId)
      .join()
  }

  beforeEach(() => {
    vi.restoreAllMocks()
    similar('b', 'c')
    dataProvider.getList = vi.fn().mockResolvedValue({ data: songs('a', 'r') })
  })

  it('adds similar songs that are not in the queue yet', async () => {
    expect(await play()).toBe('a,b,c')
    expect(subsonic.getSimilarSongs2).toHaveBeenCalledWith('b')
  })

  it('takes random songs when there are no similar ones', async () => {
    similar()
    expect(await play()).toBe('a,b,r')
  })

  it('takes random songs when the similar ones cannot be loaded', async () => {
    vi.spyOn(subsonic, 'getSimilarSongs2').mockRejectedValue(new Error())
    expect(await play()).toBe('a,b,r')
  })

  it('takes random songs when set to', async () => {
    expect(await play({ autoplay: 'random' })).toBe('a,b,r')
  })

  it.each([
    ['it is off', { autoplay: 'off' }],
    ['the queue repeats', { mode: 'orderLoop' }],
    ['the queue is shuffled', { mode: 'shufflePlay' }],
    ['another song follows', { uuid: 'a' }],
  ])('adds nothing when %s', async (_, options) => {
    expect(await play(options)).toBe('a,b')
  })
})
