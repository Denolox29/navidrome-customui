import React, { useCallback } from 'react'
import { useGetOne } from 'react-admin'
import { GlobalHotKeys } from 'react-hotkeys'
import { makeStyles } from '@material-ui/core/styles'
import { LoveButton, RatingField, useToggleLove } from '../common'
import { keyMap, stopArrowKeys } from '../hotkeys'
import config from '../config'

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
  },
}))

// Rating and favourite of the current song
const PlayerToolbar = ({ id, isRadio, size, hotkeys }) => {
  const { data, loading } = useGetOne('song', id, { enabled: !!id && !isRadio })
  const [toggleLove, toggling] = useToggleLove('song', data)
  const classes = useStyles()

  const handlers = {
    TOGGLE_LOVE: useCallback(() => toggleLove(), [toggleLove]),
  }

  return (
    <div className={classes.root}>
      {hotkeys && (
        <GlobalHotKeys keyMap={keyMap} handlers={handlers} allowChanges />
      )}
      {config.enableStarRating && data && !isRadio && (
        <span onKeyDown={stopArrowKeys}>
          <RatingField record={data} resource="song" size={size} />
        </span>
      )}
      <LoveButton
        record={data}
        resource="song"
        size={size === 'large' ? 'medium' : 'small'}
        disabled={loading || toggling || !id || isRadio}
      />
    </div>
  )
}

export default PlayerToolbar
