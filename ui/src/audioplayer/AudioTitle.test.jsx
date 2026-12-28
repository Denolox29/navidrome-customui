import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, it, expect, beforeEach, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { useDrag } from 'react-dnd'
import AudioTitle from './AudioTitle'

vi.mock('react-redux', () => ({
  useDispatch: () => vi.fn(),
  useSelector: () => undefined,
}))

vi.mock('react-dnd', () => ({
  useDrag: vi.fn(() => [null, () => {}]),
}))

const renderTitle = (title) => render(title, { wrapper: MemoryRouter })

describe('<AudioTitle />', () => {
  const baseSong = {
    id: 'song-1',
    albumId: 'album-1',
    playlistId: 'playlist-1',
    title: 'Test Song',
    artist: 'Artist',
    album: 'Album',
    year: '2020',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => vi.unstubAllGlobals())

  it('drags the song and not its place in the playlist', () => {
    const song = { ...baseSong, id: '7', mediaFileId: 'song-1' }
    renderTitle(<AudioTitle audioInfo={{ trackId: 'song-1', song }} />)
    expect(useDrag.mock.calls[0][0]().item).toEqual({ ids: ['song-1'] })
  })

  it('links to playlist when playlistId is provided', () => {
    const audioInfo = { trackId: 'track-1', song: baseSong }
    renderTitle(<AudioTitle audioInfo={audioInfo} gainInfo={{}} />)
    const link = screen.getByRole('link', { name: 'Test Song' })
    expect(link.getAttribute('href')).toBe('/playlist/playlist-1/show')
  })

  it('falls back to album link when no playlistId', () => {
    const audioInfo = {
      trackId: 'track-1',
      song: { ...baseSong, playlistId: undefined },
    }
    renderTitle(<AudioTitle audioInfo={audioInfo} gainInfo={{}} />)
    const link = screen.getByRole('link', { name: 'Test Song' })
    expect(link.getAttribute('href')).toBe('/album/album-1/show')
  })

  it('links each artist and the album, and tells the full screen to close', () => {
    const song = {
      ...baseSong,
      artist: 'One feat. Two',
      participants: {
        artist: [
          { id: 'a1', name: 'One' },
          { id: 'a2', name: 'Two' },
        ],
      },
    }
    // The artist links need to know how wide the window is
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addListener: () => {},
      removeListener: () => {},
    }))
    const onClick = vi.fn()
    renderTitle(
      <AudioTitle audioInfo={{ trackId: 't', song }} onClick={onClick} />,
    )
    const link = (name) => screen.getByRole('link', { name })
    expect(link('One').getAttribute('href')).toContain('a1')
    expect(link('Two').getAttribute('href')).toContain('a2')
    expect(link('Album').getAttribute('href')).toBe('/album/album-1/show')
    fireEvent.click(link('Two'))
    fireEvent.click(link('Album'))
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('shows plain text where there is nothing to link to', () => {
    const song = { title: 'Stream', artist: 'Someone', album: 'Show' }
    renderTitle(
      <AudioTitle audioInfo={{ trackId: 'r', isRadio: true, song }} />,
    )
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByText('Someone')).toBeInTheDocument()
  })

  it('shows sample rate and bit depth for lossless songs', () => {
    const audioInfo = {
      trackId: 'track-1',
      song: { ...baseSong, suffix: 'flac', sampleRate: 96000, bitDepth: 24 },
    }
    renderTitle(<AudioTitle audioInfo={audioInfo} gainInfo={{}} showQuality />)
    expect(screen.getByText('FLAC 96/24')).toBeInTheDocument()
  })
})
