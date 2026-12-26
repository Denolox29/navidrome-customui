import React from 'react'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useGetOne } from 'react-admin'
import PlayerToolbar from './PlayerToolbar'

vi.mock('react-admin', async () => ({
  ...(await vi.importActual('react-admin')),
  useGetOne: vi.fn(),
}))
vi.mock('../common', () => ({
  LoveButton: ({ disabled }) => <button disabled={disabled}>Love</button>,
  RatingField: () => <div data-testid="rating" />,
  useToggleLove: () => [vi.fn(), false],
}))
vi.mock('react-hotkeys', () => ({
  GlobalHotKeys: () => <div data-testid="hotkeys" />,
}))

describe('<PlayerToolbar />', () => {
  beforeEach(() => {
    useGetOne.mockReturnValue({ data: { id: 'song-1' }, loading: false })
  })

  it('offers rating and favourite for a song', () => {
    render(<PlayerToolbar id="song-1" />)
    expect(screen.getByTestId('rating')).toBeInTheDocument()
    expect(screen.getByText('Love')).toBeEnabled()
    // The bar and the full screen view are open together: only one may own the shortcut
    expect(screen.queryByTestId('hotkeys')).toBeNull()
  })

  it('offers neither for a radio', () => {
    render(<PlayerToolbar id="radio-1" isRadio />)
    expect(screen.queryByTestId('rating')).toBeNull()
    expect(screen.getByText('Love')).toBeDisabled()
  })
})
