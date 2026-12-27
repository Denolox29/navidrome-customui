import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ReorderableList } from './ReorderableList'

describe('<ReorderableList />', () => {
  // Drags row A over row B, and drops it on `target`
  const drag = (target) => {
    const onDragEnd = vi.fn()
    render(
      <>
        <ReorderableList onDragEnd={onDragEnd} nodeSelector="tr">
          <table>
            <tbody>
              <tr>
                <td>A</td>
              </tr>
              <tr>
                <td>B</td>
              </tr>
            </tbody>
          </table>
        </ReorderableList>
        <div>Sidebar</div>
      </>,
    )
    const row = screen.getByText('A').closest('tr')
    fireEvent.mouseDown(row)
    fireEvent.dragStart(row, { dataTransfer: { setData: vi.fn() } })
    fireEvent.dragEnter(screen.getByText('B'))
    fireEvent.drop(screen.getByText(target))
    fireEvent.dragEnd(row)
    return onDragEnd
  }

  it('moves a row that is dropped in the list', () => {
    expect(drag('B')).toHaveBeenCalledWith(0, 1)
  })

  it('leaves the order alone when the row is dropped on a playlist', () => {
    expect(drag('Sidebar')).not.toHaveBeenCalled()
  })
})
