import React from 'react'
import { render, fireEvent, screen, waitFor } from '@testing-library/react'
import { TestContext } from 'ra-test'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { SongContextMenu } from './SongContextMenu'
import subsonic from '../subsonic'

vi.mock('../subsonic', () => ({
  default: {
    getSimilarSongs2: vi.fn(),
    setRating: vi.fn().mockResolvedValue({}),
  },
}))

vi.mock('../config', () => ({
  default: {
    enableDownloads: true,
    enableFavourites: true,
    enableSharing: true,
    enableExternalServices: true,
    enableStarRating: true,
  },
}))

const mockDispatch = vi.fn()
vi.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector) => selector({}),
}))

const getPlaylistsMock = vi.fn()
const setSongHidden = vi.fn().mockResolvedValue({ data: {} })
const getOne = vi.fn().mockResolvedValue({ data: {} })
const mockRefresh = vi.fn()
const mockNotify = vi.fn()

vi.mock('react-admin', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useNotify: () => mockNotify,
    useRefresh: () => mockRefresh,
    useRedirect: () => (url) => {
      window.location.hash = `#${url}`
    },
    useDataProvider: () => ({
      getPlaylists: getPlaylistsMock,
      setSongHidden,
      getOne,
      inspect: vi.fn().mockResolvedValue({
        data: { rawTags: {} },
      }),
    }),
  }
})

describe('SongContextMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.location.hash = ''
    getPlaylistsMock.mockResolvedValue({
      data: [{ id: 'pl1', name: 'Pl 1' }],
    })
    subsonic.getSimilarSongs2.mockResolvedValue({
      json: {
        'subsonic-response': {
          status: 'ok',
          similarSongs2: { song: [{ id: 's1' }] },
        },
      },
    })
  })

  it('navigates to playlist when selected', async () => {
    render(
      <TestContext>
        <SongContextMenu record={{ id: 'song1', size: 1 }} resource="song" />
      </TestContext>,
    )
    fireEvent.click(screen.getAllByRole('button')[2])
    await waitFor(() =>
      screen.getByText(/resources\.song\.actions\.showInPlaylist/),
    )
    fireEvent.click(
      screen.getByText(/resources\.song\.actions\.showInPlaylist/),
    )
    await waitFor(() => screen.getByText('Pl 1'))
    fireEvent.click(screen.getByText('Pl 1'))
    expect(window.location.hash).toBe('#/playlist/pl1/show')
  })

  it('stops event propagation when playlist submenu is closed', async () => {
    const mockOnClick = vi.fn()
    render(
      <TestContext>
        <div onClick={mockOnClick}>
          <SongContextMenu record={{ id: 'song1', size: 1 }} resource="song" />
        </div>
      </TestContext>,
    )

    // Open main menu
    fireEvent.click(screen.getAllByRole('button')[2])
    await waitFor(() =>
      screen.getByText(/resources\.song\.actions\.showInPlaylist/),
    )

    // Open playlist submenu
    fireEvent.click(
      screen.getByText(/resources\.song\.actions\.showInPlaylist/),
    )
    await waitFor(() => screen.getByText('Pl 1'))

    // Click outside the playlist submenu (should close it without triggering parent click)
    fireEvent.click(document.body)

    expect(mockOnClick).not.toHaveBeenCalled()
  })

  it.each([
    [undefined, 'hide', true],
    [true, 'show', false],
  ])('toggles a song with hidden=%s', async (hidden, entry, next) => {
    render(
      <TestContext>
        <SongContextMenu
          record={{ id: '3', mediaFileId: 's9', hidden }}
          resource="playlistTrack"
        />
      </TestContext>,
    )
    fireEvent.click(screen.getAllByRole('button').at(-1))
    fireEvent.click(await screen.findByText(`resources.song.actions.${entry}`))
    await waitFor(() => expect(mockRefresh).toHaveBeenCalled())
    expect(setSongHidden).toHaveBeenCalledWith('s9', next)
    expect(getOne).toHaveBeenCalledWith('song', { id: 's9' })
  })

  it('rates the song of a playlist row and stays open', async () => {
    render(
      <TestContext>
        <SongContextMenu
          record={{ id: '3', mediaFileId: 's9', rating: 2 }}
          resource="playlistTrack"
        />
      </TestContext>,
    )
    fireEvent.click(screen.getAllByRole('button').at(-1))
    fireEvent.click(await screen.findByLabelText('4 Stars'))
    await waitFor(() => expect(getOne).toHaveBeenCalled())
    expect(subsonic.setRating).toHaveBeenCalledWith('s9', 4)

    const entry = screen.getByLabelText('resources.song.fields.rating: 2')
    fireEvent.keyDown(entry, { key: 'ArrowRight' })
    expect(subsonic.setRating).toHaveBeenCalledWith('s9', 3)
  })

  it('hides "Show in Playlist" when the song is in none', async () => {
    getPlaylistsMock.mockResolvedValue({ data: [] })
    render(
      <TestContext>
        <SongContextMenu record={{ id: 'song1', size: 1 }} resource="song" />
      </TestContext>,
    )
    fireEvent.click(screen.getAllByRole('button')[2])
    await waitFor(() => expect(getPlaylistsMock).toHaveBeenCalled())
    expect(
      screen.queryByText(/resources\.song\.actions\.showInPlaylist/),
    ).not.toBeInTheDocument()
  })

  it('offers "Remove from playlist" only where the list allows it', () => {
    const record = { id: '3', mediaFileId: 'song1' }
    const onRemove = vi.fn()
    const label = 'resources.song.actions.removeFromPlaylist'
    const { rerender } = render(
      <TestContext>
        <SongContextMenu record={record} />
      </TestContext>,
    )
    fireEvent.click(screen.getAllByRole('button')[2])
    expect(screen.queryByText(label)).not.toBeInTheDocument()
    rerender(
      <TestContext>
        <SongContextMenu record={record} onRemoveFromPlaylist={onRemove} />
      </TestContext>,
    )
    fireEvent.click(screen.getByText(label))
    expect(onRemove).toHaveBeenCalledWith(record)
  })

  it('works on the queue instead of replacing it', () => {
    const playerMenu = {
      menuProps: { open: true },
      onPlay: vi.fn(),
      onRemove: vi.fn(),
      onClose: vi.fn(),
    }
    render(
      <TestContext>
        <SongContextMenu record={{ id: 'song1' }} playerMenu={playerMenu} />
      </TestContext>,
    )
    const action = (name) =>
      screen.queryByText(`resources.song.actions.${name}`)
    expect(action('addToQueue')).not.toBeInTheDocument()
    expect(action('playNext')).not.toBeInTheDocument()
    fireEvent.click(action('playNow'))
    expect(playerMenu.onPlay).toHaveBeenCalled()
    expect(playerMenu.onClose).toHaveBeenCalled()
    expect(mockDispatch).not.toHaveBeenCalled()
    fireEvent.click(action('removeFromQueue'))
    expect(playerMenu.onRemove).toHaveBeenCalled()
  })

  describe('Instant Mix action', () => {
    it('plays seed song first followed by similar songs', async () => {
      const seedRecord = { id: 'song1', title: 'Seed Song', size: 1 }
      render(
        <TestContext>
          <SongContextMenu record={seedRecord} resource="song" />
        </TestContext>,
      )

      fireEvent.click(screen.getAllByRole('button')[2])
      await waitFor(() =>
        screen.getByText(/resources\.song\.actions\.instantMix/),
      )
      fireEvent.click(screen.getByText(/resources\.song\.actions\.instantMix/))

      expect(mockNotify).toHaveBeenCalledWith('message.startingInstantMix', {
        type: 'info',
      })
      await waitFor(() => expect(mockDispatch).toHaveBeenCalled())
      expect(subsonic.getSimilarSongs2).toHaveBeenCalledWith('song1', 100)

      // Verify dispatch was called with playTracks action
      const dispatchCall = mockDispatch.mock.calls.find(
        (call) => call[0]?.type === 'PLAYER_PLAY_TRACKS',
      )
      expect(dispatchCall).toBeDefined()

      // Verify seed song is first (id property contains the first song to play)
      const { id, data } = dispatchCall[0]
      expect(id).toBe('song1')
      // Verify seed song data is included
      expect(data['song1']).toBeDefined()
    })

    it('uses mediaFileId when available (playlist context)', async () => {
      render(
        <TestContext>
          <SongContextMenu
            record={{
              id: 'playlistTrackId',
              mediaFileId: 'actualSongId',
              size: 1,
            }}
            resource="song"
          />
        </TestContext>,
      )

      fireEvent.click(screen.getAllByRole('button')[2])
      await waitFor(() =>
        screen.getByText(/resources\.song\.actions\.instantMix/),
      )
      fireEvent.click(screen.getByText(/resources\.song\.actions\.instantMix/))

      await waitFor(() =>
        expect(subsonic.getSimilarSongs2).toHaveBeenCalledWith(
          'actualSongId',
          100,
        ),
      )

      await waitFor(() => expect(mockDispatch).toHaveBeenCalled())

      // Verify the mediaFileId is used as the seed song id
      const dispatchCall = mockDispatch.mock.calls.find(
        (call) => call[0]?.type === 'PLAYER_PLAY_TRACKS',
      )
      expect(dispatchCall).toBeDefined()
      const { id, data } = dispatchCall[0]
      expect(id).toBe('actualSongId')
      // Verify seed song data is included
      expect(data['actualSongId']).toBeDefined()
    })
  })
})
