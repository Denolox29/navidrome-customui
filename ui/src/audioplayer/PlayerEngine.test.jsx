import React from 'react'
import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PlayerEngine from './PlayerEngine'

// The CommonJS builds of both do not work together in Node
vi.mock('sortablejs', () => ({ default: { mount() {} }, Swap: class {} }))
vi.mock('navidrome-music-player', () =>
  vi.importActual('navidrome-music-player/es/index.js'),
)
vi.mock('./PlayerView', () => ({ default: () => null }))

const track = (name) => ({ name, musicSrc: `/${name}.mp3`, uuid: name })

describe('PlayerEngine', () => {
  let engine, onAudioListsChange, onAudioVolumeChange, onBeforeDestroy

  const names = () => engine.state.audioLists.map((t) => t.name)
  const keyOf = (name) =>
    engine.state.audioLists.find((t) => t.name === name).__PLAYER_KEY__
  const setup = (queue) => {
    const ref = React.createRef()
    render(
      <PlayerEngine
        ref={ref}
        visible
        audioLists={queue}
        onAudioListsChange={onAudioListsChange}
        onAudioVolumeChange={onAudioVolumeChange}
        onBeforeDestroy={onBeforeDestroy}
      />,
    )
    engine = ref.current
  }

  beforeEach(() => {
    window.matchMedia = () => ({ addListener() {}, removeListener() {} })
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockReturnValue()
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue()
    onAudioListsChange = vi.fn()
    onAudioVolumeChange = vi.fn()
    onBeforeDestroy = vi.fn(() => Promise.reject())
    setup([track('a'), track('b'), track('c')])
  })

  afterEach(() => vi.restoreAllMocks())

  it('removes another track without touching the current one', () => {
    const current = engine.state.playId
    act(() => engine.removeTrack(keyOf('b')))
    expect(names()).toEqual(['a', 'c'])
    expect(engine.state.playId).toBe(current)
    expect(onAudioListsChange.mock.calls[0][1].map((t) => t.name)).toEqual([
      'a',
      'c',
    ])
  })

  it('reports full volume after a mute', () => {
    act(() => engine.onAudioMute())
    act(() => engine.unmute())
    expect(engine.audio.volume).toBe(1)
    expect(onAudioVolumeChange).toHaveBeenLastCalledWith(1)
  })

  it('goes on with the next track when the current one is removed', () => {
    act(() => engine.audioListsPlay(keyOf('b')))
    act(() => engine.removeTrack(keyOf('b')))
    expect(names()).toEqual(['a', 'c'])
    expect(engine.state.name).toBe('c')
  })
})
