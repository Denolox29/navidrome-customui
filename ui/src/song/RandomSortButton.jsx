import React from 'react'
import PropTypes from 'prop-types'
import { Button, useListContext } from 'react-admin'
import CasinoIcon from '@material-ui/icons/Casino'

// Sorts the whole library randomly on the server, over all pages. Another click shuffles again.
export const RandomSortButton = ({ onShuffle }) => {
  const { currentSort, setSort } = useListContext()
  const active = currentSort?.field === 'random'
  return (
    <Button
      label="resources.song.actions.sortRandom"
      aria-pressed={active}
      variant={active ? 'contained' : 'text'}
      onClick={() => {
        onShuffle()
        setSort('random', 'ASC')
      }}
    >
      <CasinoIcon />
    </Button>
  )
}

RandomSortButton.propTypes = { onShuffle: PropTypes.func.isRequired }
