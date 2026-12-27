import React from 'react'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ArtistMissingSongs from './ArtistMissingSongs'

const provider = vi.hoisted(() => ({ getMissingSongs: vi.fn() }))
vi.mock('../dataProvider', () => ({ useDirectDataProvider: () => provider }))
vi.mock('react-admin', () => ({ useTranslate: () => (key) => key }))

describe('<ArtistMissingSongs />', () => {
  afterEach(cleanup)

  it('shows title, album and cover', async () => {
    provider.getMissingSongs.mockResolvedValue({
      data: [
        { title: 'Song', album: 'Album', coverUrl: 'http://cover/1.jpg' },
        { title: 'No cover', album: 'Other' },
      ],
    })
    const { container } = render(<ArtistMissingSongs artistId="ar1" />)
    await screen.findByText('Song')
    expect(screen.getByText('Album')).toBeTruthy()
    expect(container.querySelectorAll('img')).toHaveLength(1)
    expect(provider.getMissingSongs).toHaveBeenCalledWith('ar1')
  })

  it('stays away without songs or on an error', async () => {
    for (const answer of [
      () => Promise.resolve({ data: [] }),
      () => Promise.reject(new Error('offline')),
    ]) {
      provider.getMissingSongs.mockReset().mockImplementation(answer)
      const { container } = render(<ArtistMissingSongs artistId="ar1" />)
      await waitFor(() => expect(provider.getMissingSongs).toHaveBeenCalled())
      expect(container.innerHTML).toBe('')
    }
  })
})
