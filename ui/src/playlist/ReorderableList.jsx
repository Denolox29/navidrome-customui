import React, { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import ReactDragListView from 'react-drag-listview'

// Rows can be dragged to a new place in the list, and also to a playlist in the sidebar. The latter must not
// move the row here, although the pointer passed other rows on its way.
const SortableRows = ({ onDragEnd, children, ...rest }) => {
  const droppedOutside = useRef(false)

  useEffect(() => {
    const onDragStart = () => {
      droppedOutside.current = false
    }
    const onDrop = (e) => {
      droppedOutside.current = !e.target.closest('table')
    }
    // Capture, as react-dnd may stop the events
    window.addEventListener('dragstart', onDragStart, true)
    window.addEventListener('drop', onDrop, true)
    return () => {
      window.removeEventListener('dragstart', onDragStart, true)
      window.removeEventListener('drop', onDrop, true)
    }
  }, [])

  return (
    <ReactDragListView
      {...rest}
      onDragEnd={(from, to) => droppedOutside.current || onDragEnd(from, to)}
    >
      {children}
    </ReactDragListView>
  )
}

SortableRows.propTypes = {
  onDragEnd: PropTypes.func.isRequired,
  children: PropTypes.node,
}

export const ReorderableList = ({ readOnly, children, ...rest }) =>
  readOnly ? children : <SortableRows {...rest}>{children}</SortableRows>
