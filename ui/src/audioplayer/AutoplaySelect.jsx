import React from 'react'
import PropTypes from 'prop-types'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslate } from 'react-admin'
import { MenuItem, TextField } from '@material-ui/core'
import { setAutoplay } from '../actions'
import { AUTOPLAY_OFF, AUTOPLAY_RANDOM, AUTOPLAY_SIMILAR } from './useAutoplay'

const choices = [AUTOPLAY_SIMILAR, AUTOPLAY_RANDOM, AUTOPLAY_OFF]

export const AutoplaySelect = ({ className, id, fullWidth }) => {
  const translate = useTranslate()
  const dispatch = useDispatch()
  const value = useSelector(
    (state) => state.settings.autoplay || AUTOPLAY_SIMILAR,
  )
  return (
    <TextField
      select
      id={id}
      className={className}
      fullWidth={fullWidth}
      variant="outlined"
      size="small"
      margin="dense"
      label={translate('menu.autoplay.name')}
      value={value}
      onChange={(e) => dispatch(setAutoplay(e.target.value))}
    >
      {choices.map((choice) => (
        <MenuItem key={choice} value={choice}>
          {translate(`menu.autoplay.${choice}`)}
        </MenuItem>
      ))}
    </TextField>
  )
}

AutoplaySelect.propTypes = {
  className: PropTypes.string,
  id: PropTypes.string.isRequired,
  fullWidth: PropTypes.bool,
}
