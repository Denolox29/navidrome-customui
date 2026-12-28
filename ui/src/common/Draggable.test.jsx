import React from 'react'
import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DndProvider, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Draggable } from './Draggable'
import { DraggableTypes } from '../consts'

const Target = ({ onDrop }) => {
  const [, ref] = useDrop(() => ({
    accept: DraggableTypes.ALL,
    drop: (item) => void onDrop(item),
  }))
  return <div ref={ref}>target</div>
}

const drag = async (props) => {
  const onDrop = vi.fn()
  render(
    <DndProvider backend={HTML5Backend}>
      <Draggable {...props}>source</Draggable>
      <Target onDrop={onDrop} />
    </DndProvider>,
  )
  const fire = (type, node) => {
    const event = createEvent[type](node)
    Object.defineProperty(event, 'dataTransfer', {
      value: { setData: () => {}, setDragImage: () => {}, types: [] },
    })
    fireEvent(node, event)
  }
  fire('dragStart', screen.getByText('source'))
  await new Promise((resolve) => setTimeout(resolve, 10))
  fire('dragEnter', screen.getByText('target'))
  fire('dragOver', screen.getByText('target'))
  fire('drop', screen.getByText('target'))
  return onDrop
}

describe('<Draggable />', () => {
  it.each([
    [DraggableTypes.SONG, { ids: ['1'] }],
    [DraggableTypes.ALBUM, { albumIds: ['1'] }],
    [DraggableTypes.ARTIST, { artistIds: ['1'] }],
  ])('drops a %s', async (type, item) => {
    expect(await drag({ type, id: '1' })).toHaveBeenCalledWith(item)
  })

  it('cannot be dragged without an id', async () => {
    expect(await drag({ type: DraggableTypes.SONG })).not.toHaveBeenCalled()
  })
})
