import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { useRightClickMenu } from './useRightClickMenu'

const Row = ({ enabled = true, onOpen }) => {
  const { ref, menuProps, close } = useRightClickMenu(enabled, onOpen)
  return (
    <ul>
      <li>
        <b>Song</b>
        <span ref={ref} />
        {menuProps && (
          <button onClick={close}>
            {JSON.stringify(menuProps.anchorPosition)}
          </button>
        )}
      </li>
    </ul>
  )
}

describe('useRightClickMenu', () => {
  it('opens at the pointer from anywhere in the row', () => {
    const onOpen = vi.fn()
    render(<Row onOpen={onOpen} />)
    // fireEvent returns false when the browser menu was prevented
    const allowed = fireEvent.contextMenu(screen.getByText('Song'), {
      clientX: 12,
      clientY: 34,
    })
    expect(allowed).toBe(false)
    expect(onOpen).toHaveBeenCalled()
    fireEvent.click(screen.getByText('{"top":34,"left":12}'))
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('leaves the browser menu alone when disabled', () => {
    render(<Row enabled={false} />)
    expect(fireEvent.contextMenu(screen.getByText('Song'))).toBe(true)
  })
})
