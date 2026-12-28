import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { SongSimpleList } from './SongSimpleList'

vi.mock('./index', () => ({
  DurationField: () => null,
  SongContextMenu: () => null,
  RatingField: () => null,
}))
vi.mock('./CoverThumb', () => ({ CoverThumb: () => null }))
vi.mock('react-redux', () => ({ useDispatch: () => vi.fn() }))
vi.mock('react-admin', () => ({ sanitizeListRestProps: () => ({}) }))

describe('<SongSimpleList />', () => {
  it('has songs that can be dragged, also after they were rated', () => {
    const list = (rating) => (
      <DndProvider backend={HTML5Backend}>
        <SongSimpleList
          ids={['song-1']}
          data={{ 'song-1': { id: 'song-1', title: 'Song', rating } }}
          total={1}
        />
      </DndProvider>
    )
    const { rerender } = render(list(0))
    const row = () => screen.getByText('Song').closest('[draggable="true"]')
    expect(row()).not.toBeNull()
    rerender(list(5))
    expect(row()).not.toBeNull()
  })
})
