import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { SongDatagridRow } from './SongDatagrid'

vi.mock('../subsonic', () => ({ default: {} }))
vi.mock('../common', () => ({ AlbumContextMenu: () => null }))
vi.mock('react-redux', () => ({ useDispatch: () => vi.fn() }))
vi.mock('react-admin', async () => {
  const { forwardRef } = await import('react')
  return {
    PureDatagridBody: () => null,
    PureDatagridRow: forwardRef(function Row({ record }, ref) {
      return (
        <tr ref={ref}>
          <td>{record.title}</td>
        </tr>
      )
    }),
    useTranslate: () => (key) => key,
  }
})

describe('<SongDatagridRow />', () => {
  it('can still be dragged after the song was rated', () => {
    const row = (rating) => (
      <DndProvider backend={HTML5Backend}>
        <table>
          <tbody>
            <SongDatagridRow
              record={{ id: 'song-1', title: 'Song', rating }}
              firstTracksOfDiscs={new Set()}
            />
          </tbody>
        </table>
      </DndProvider>
    )
    const { rerender } = render(row(0))
    const draggable = () =>
      screen.getByText('Song').closest('tr').getAttribute('draggable')
    expect(draggable()).toBe('true')
    rerender(row(5))
    expect(draggable()).toBe('true')
  })
})
