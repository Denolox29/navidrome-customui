import React from 'react'
import PropTypes from 'prop-types'
import { useSelector } from 'react-redux'
import { useDrag } from 'react-dnd'
import { Typography } from '@material-ui/core'
import clsx from 'clsx'
import { makeStyles } from '@material-ui/core/styles'
import { CoverThumb } from './CoverThumb'
import { SongContextMenu } from './SongContextMenu'
import { DraggableTypes } from '../consts'

const useStyles = makeStyles((theme) => ({
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(2),
    minWidth: 0,
    padding: theme.spacing(0, 1),
    borderRadius: 6,
    '&:hover': { backgroundColor: theme.palette.action.hover },
  },
  song: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    padding: theme.spacing(0.75, 0),
    border: 0,
    background: 'none',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
  },
  hidden: { opacity: 0.45 },
  text: { minWidth: 0 },
  lead: { fontVariantNumeric: 'tabular-nums' },
}))

// A list item with a song: `lead` stands before the cover, `children` before the buttons.
export const SongRow = ({
  song,
  lead,
  leadWidth,
  secondary,
  onPlay,
  children,
}) => {
  const classes = useStyles()
  // The store has the newer record after the song was loved
  const record = useSelector(
    (state) => state.admin.resources.song?.data[song.id] || song,
  )
  const [, dragSongRef] = useDrag(
    () => ({
      type: DraggableTypes.SONG,
      item: { ids: [song.id] },
      options: { dropEffect: 'copy' },
    }),
    [song.id],
  )
  return (
    <li
      ref={dragSongRef}
      className={clsx(classes.row, record.hidden && classes.hidden)}
    >
      <Typography
        variant="body2"
        color="textSecondary"
        className={classes.lead}
        style={{ width: leadWidth }}
      >
        {lead}
      </Typography>
      <button
        type="button"
        className={classes.song}
        disabled={record.missing}
        onClick={onPlay}
      >
        <CoverThumb record={record} size={44} />
        <span className={classes.text}>
          <Typography component="span" display="block" noWrap>
            {record.title}
          </Typography>
          <Typography
            component="span"
            display="block"
            variant="body2"
            color="textSecondary"
            noWrap
          >
            {secondary}
          </Typography>
        </span>
      </button>
      {children}
      <SongContextMenu record={record} />
    </li>
  )
}

SongRow.propTypes = {
  song: PropTypes.object.isRequired,
  lead: PropTypes.node.isRequired,
  leadWidth: PropTypes.number.isRequired,
  secondary: PropTypes.string,
  onPlay: PropTypes.func.isRequired,
  children: PropTypes.node,
}
