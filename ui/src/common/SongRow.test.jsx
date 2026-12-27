import React from 'react'
import { render } from '@testing-library/react'
import { useDrag } from 'react-dnd'
import { describe, expect, it, vi } from 'vitest'
import { DraggableTypes } from '../consts'
import { SongRow } from './SongRow'

const dragRef = vi.hoisted(() => vi.fn())
vi.mock('react-dnd', () => ({ useDrag: vi.fn(() => [{}, dragRef]) }))
vi.mock('react-redux', () => ({
  useSelector: (selector) => selector({ admin: { resources: {} } }),
}))
vi.mock('./CoverThumb', () => ({ CoverThumb: () => null }))
vi.mock('./SongContextMenu', () => ({ SongContextMenu: () => null }))

describe('<SongRow />', () => {
  it('can be dragged to a playlist', () => {
    const { container } = render(
      <SongRow
        song={{ id: 'song-1', title: 'Song' }}
        lead={1}
        leadWidth={20}
        onPlay={vi.fn()}
      />,
    )
    expect(useDrag.mock.calls[0][0]()).toMatchObject({
      type: DraggableTypes.SONG,
      item: { ids: ['song-1'] },
    })
    expect(dragRef).toHaveBeenCalledWith(container.querySelector('li'))
  })
})
