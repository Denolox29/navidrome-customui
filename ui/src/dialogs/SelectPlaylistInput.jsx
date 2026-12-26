import React, { useState } from 'react'
import PropTypes from 'prop-types'
import {
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  TextField,
  Typography,
} from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import AddIcon from '@material-ui/icons/Add'
import { useGetList, useTranslate } from 'react-admin'
import { canChangeTracks, CoverThumb } from '../common'

const useStyles = makeStyles((theme) => ({
  root: { display: 'flex', flexDirection: 'column', height: '100%' },
  list: { flex: 1, minHeight: 0, overflow: 'auto' },
  item: { borderRadius: theme.shape.borderRadius },
  add: {
    width: 40,
    height: 40,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    backgroundColor: theme.palette.action.selected,
  },
}))

// Calls onSelect with the playlist that was clicked, or with only a name for a new one
export const SelectPlaylistInput = ({ onSelect, disabled }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const [text, setText] = useState('')
  const name = text.trim()

  const { ids, data, loaded } = useGetList(
    'playlist',
    { page: 1, perPage: -1 },
    { field: 'name', order: 'ASC' },
    { smart: false },
  )
  const playlists = (ids || [])
    .map((id) => data[id])
    .filter((pls) => pls && canChangeTracks(pls))
    .filter((pls) => pls.name.toLowerCase().includes(name.toLowerCase()))
  const exact = playlists.find(
    (pls) => pls.name.toLowerCase() === name.toLowerCase(),
  )

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && name && !disabled) {
      e.preventDefault()
      onSelect(exact || { name })
    }
  }

  return (
    <div className={classes.root}>
      <TextField
        autoFocus
        fullWidth
        size="small"
        variant="outlined"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={translate('resources.playlist.actions.searchOrCreate')}
        inputProps={{
          'aria-label': translate('resources.playlist.actions.searchOrCreate'),
        }}
      />
      <List className={classes.list}>
        {name && !exact && (
          <ListItem
            button
            disabled={disabled}
            className={classes.item}
            onClick={() => onSelect({ name })}
          >
            <ListItemIcon>
              <span className={classes.add}>
                <AddIcon />
              </span>
            </ListItemIcon>
            <ListItemText
              primary={translate('resources.playlist.actions.addNewPlaylist', {
                name,
              })}
            />
          </ListItem>
        )}
        {playlists.map((pls) => (
          <ListItem
            button
            key={pls.id}
            disabled={disabled}
            className={classes.item}
            onClick={() => onSelect(pls)}
          >
            <ListItemIcon>
              <CoverThumb record={pls} />
            </ListItemIcon>
            <ListItemText
              primary={pls.name}
              secondary={
                pls.songCount >= 0 &&
                translate('resources.playlist.songCount', {
                  smart_count: pls.songCount,
                })
              }
            />
          </ListItem>
        ))}
      </List>
      {loaded && !name && playlists.length === 0 && (
        <Typography color="textSecondary">
          {translate('resources.playlist.message.typeToCreate')}
        </Typography>
      )}
    </div>
  )
}

SelectPlaylistInput.propTypes = {
  onSelect: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
}
