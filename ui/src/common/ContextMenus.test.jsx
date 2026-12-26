import React from 'react'
import { cleanup, render, fireEvent, screen } from '@testing-library/react'
import { TestContext } from 'ra-test'
import { afterEach, describe, it, expect, vi, beforeEach } from 'vitest'
import { ThemeProvider, createTheme } from '@material-ui/core/styles'
import { AlbumContextMenu, ArtistContextMenu } from './ContextMenus'

const mockDispatch = vi.fn()
vi.mock('react-redux', () => ({ useDispatch: () => mockDispatch }))

const { mockConfig } = vi.hoisted(() => ({
  mockConfig: {
    enableFavourites: false,
    variousArtistsId: 'various',
  },
}))
vi.mock('../config', () => ({ default: mockConfig }))

const { mockPermissions, mockRefreshMetadata } = vi.hoisted(() => ({
  mockPermissions: { value: 'admin' },
  mockRefreshMetadata: vi.fn(),
}))

vi.mock('react-admin', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useNotify: () => vi.fn(),
    usePermissions: () => ({ permissions: mockPermissions.value }),
    useDataProvider: () => ({
      getList: vi.fn(),
      refreshMetadata: mockRefreshMetadata,
    }),
    useTranslate: () => (x) => x,
  }
})

describe('ContextMenus', () => {
  const renderMenu = (Menu, record) => {
    render(
      <TestContext>
        <ThemeProvider theme={createTheme()}>
          <Menu record={record} />
        </ThemeProvider>
      </TestContext>,
    )
    fireEvent.click(screen.getByLabelText('more'))
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockPermissions.value = 'admin'
  })

  describe('go to artist', () => {
    const album = { id: 'al1', name: 'Album', albumArtistId: 'ar1' }
    const label = 'resources.song.actions.goToArtist'
    afterEach(() => {
      window.location.hash = ''
    })

    it('is on the album menu', () => {
      renderMenu(AlbumContextMenu, album)
      expect(screen.getByText(label)).toBeInTheDocument()
    })

    it('is hidden on the page of that artist and for various artists', () => {
      window.location.hash = '#/artist/ar1/show'
      renderMenu(AlbumContextMenu, album)
      expect(screen.queryByText(label)).not.toBeInTheDocument()
      cleanup()
      renderMenu(AlbumContextMenu, { ...album, albumArtistId: 'various' })
      expect(screen.queryByText(label)).not.toBeInTheDocument()
    })
  })

  it('opens the info of the album', () => {
    const album = { id: 'al1', name: 'Album' }
    renderMenu(AlbumContextMenu, album)
    fireEvent.click(screen.getByText('resources.album.actions.info'))
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ record: album }),
    )
  })

  describe('refresh metadata', () => {
    it('shows the item for admins on the album menu', () => {
      renderMenu(AlbumContextMenu, { id: 'al1', name: 'Album', songCount: 1 })
      expect(
        screen.getByText('resources.album.actions.refresh'),
      ).toBeInTheDocument()
    })

    // Menu order comes from key insertion order in the options object, so it is easy to
    // change by accident when adding an entry.
    it('places the item directly above Get Info', () => {
      renderMenu(AlbumContextMenu, { id: 'al1', name: 'Album', songCount: 1 })
      const labels = screen
        .getAllByRole('menuitem')
        .map((item) => item.textContent)
      const refreshAt = labels.indexOf('resources.album.actions.refresh')
      const infoAt = labels.indexOf('resources.album.actions.info')

      expect(refreshAt).toBeGreaterThanOrEqual(0)
      expect(infoAt).toEqual(refreshAt + 1)
    })

    it('shows the item for admins on the artist menu', () => {
      renderMenu(ArtistContextMenu, { id: 'ar1', name: 'Artist', stats: {} })
      expect(
        screen.getByText('resources.album.actions.refresh'),
      ).toBeInTheDocument()
    })

    it('hides the item for regular users', () => {
      mockPermissions.value = 'regular'
      renderMenu(AlbumContextMenu, { id: 'al1', name: 'Album', songCount: 1 })
      expect(
        screen.queryByText('resources.album.actions.refresh'),
      ).not.toBeInTheDocument()
    })

    it('calls refreshMetadata with the resource and id', () => {
      mockRefreshMetadata.mockResolvedValue({})
      renderMenu(AlbumContextMenu, { id: 'al1', name: 'Album', songCount: 1 })
      fireEvent.click(screen.getByText('resources.album.actions.refresh'))
      expect(mockRefreshMetadata).toHaveBeenCalledWith('album', 'al1')
    })
  })
})
