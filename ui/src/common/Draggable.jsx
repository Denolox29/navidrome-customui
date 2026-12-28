import React from 'react'
import PropTypes from 'prop-types'
import { useDrag } from 'react-dnd'
import { DraggableTypes } from '../consts'

const ID_KEYS = {
  [DraggableTypes.SONG]: 'ids',
  [DraggableTypes.ALBUM]: 'albumIds',
  [DraggableTypes.ARTIST]: 'artistIds',
}

// An element that stands for a song, album or artist and can be dragged to a playlist.
export const Draggable = ({
  type,
  id,
  component: Component = 'div',
  ...props
}) => {
  const [, dragRef] = useDrag(
    () => ({ type, item: { [ID_KEYS[type]]: [id] }, canDrag: !!id }),
    [type, id],
  )
  return <Component ref={dragRef} {...props} />
}

Draggable.propTypes = {
  type: PropTypes.oneOf(Object.keys(ID_KEYS)).isRequired,
  id: PropTypes.string, // left out for something that is not in the library, such as a radio
  component: PropTypes.elementType,
}
