import * as React from 'react'
import { TestContext } from 'ra-test'
import { DataProviderContext } from 'react-admin'
import {
  cleanup,
  fireEvent,
  render,
  waitFor,
  screen,
} from '@testing-library/react'
import { AddToPlaylistDialog } from './AddToPlaylistDialog'
import { addToPlaylistDialogReducer } from '../reducers'
import { describe, beforeAll, afterEach, it, expect, vi } from 'vitest'

const playlists = [
  { id: 'pl-1', name: 'Rock', ownerId: 'admin' },
  { id: 'pl-2', name: 'Jazz', ownerId: 'admin' },
  { id: 'pl-3', name: 'Rock of others', ownerId: 'someone' },
  { id: 'pl-4', name: 'Smart Rock', ownerId: 'admin', rules: {} },
]
const selectedIds = ['song-1', 'song-2']

const setup = (tracks = []) => {
  const onSuccess = vi.fn()
  const dataProvider = {
    getList: vi
      .fn()
      .mockResolvedValue({ data: playlists, total: playlists.length }),
    create: vi.fn().mockResolvedValue({ data: { id: 'new-id', name: 'New' } }),
    getPlaylistTracks: vi.fn().mockResolvedValue({ data: tracks }),
  }
  render(
    <DataProviderContext.Provider value={dataProvider}>
      <TestContext
        enableReducers
        customReducers={{ addToPlaylistDialog: addToPlaylistDialogReducer }}
        initialState={{
          addToPlaylistDialog: {
            open: true,
            duplicateSong: false,
            selectedIds,
            onSuccess,
          },
          admin: {
            resources: {
              playlist: {
                props: { name: 'playlist' },
                data: {},
                list: { cachedRequests: {}, params: {}, ids: [] },
              },
            },
          },
        }}
      >
        <AddToPlaylistDialog />
      </TestContext>
    </DataProviderContext.Provider>,
  )
  const added = (playlistId, ids) =>
    waitFor(() =>
      expect(dataProvider.create).toHaveBeenCalledWith('playlistTrack', {
        data: { ids },
        filter: { playlist_id: playlistId },
      }),
    )
  return { dataProvider, onSuccess, added }
}

describe('AddToPlaylistDialog', () => {
  beforeAll(() => localStorage.setItem('userId', 'admin'))
  afterEach(cleanup)

  it('adds the songs with one click on a playlist', async () => {
    const { onSuccess, added } = setup()
    fireEvent.click(await screen.findByText('Rock'))
    await added('pl-1', selectedIds)
    await waitFor(() => expect(onSuccess).toHaveBeenCalled())
  })

  it('offers only playlists whose songs the user can change', async () => {
    setup()
    await screen.findByText('Jazz')
    expect(screen.queryByText('Rock of others')).toBeNull()
    expect(screen.queryByText('Smart Rock')).toBeNull()
  })

  it('creates a playlist from the typed name', async () => {
    const { dataProvider, added } = setup()
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: ' New ' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    await added('new-id', selectedIds)
    expect(dataProvider.create).toHaveBeenNthCalledWith(1, 'playlist', {
      data: { name: 'New' },
    })
  })

  it('uses the existing playlist when the typed name is taken', async () => {
    const { dataProvider, added } = setup()
    await screen.findByText('Jazz')
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'jazz' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    await added('pl-2', selectedIds)
    expect(dataProvider.create).toHaveBeenCalledTimes(1)
  })

  it('asks before it adds duplicates, and can skip them', async () => {
    const { dataProvider, added } = setup([{ mediaFileId: 'song-1' }])
    fireEvent.click(await screen.findByText('Rock'))
    const skip = await screen.findByText('ra.action.skip')
    expect(dataProvider.create).not.toHaveBeenCalled()
    fireEvent.click(skip)
    await added('pl-1', ['song-2'])
  })
})
