import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { useRedirect, useTranslate } from 'react-admin'
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import { PRESETS } from './smartRules'
import { useCreatePlaylist } from './useCreatePlaylist'

const useStyles = makeStyles((theme) => ({
  chips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(1),
    margin: theme.spacing(1, 0),
  },
  heading: { marginTop: theme.spacing(3) },
  hint: { minHeight: '3em' },
  rules: { marginRight: 'auto' },
}))

const CreatePlaylistDialog = ({ open, onClose }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const redirect = useRedirect()
  const createPlaylist = useCreatePlaylist()
  const [name, setName] = useState('')
  const [preset, setPreset] = useState(null)
  const [busy, setBusy] = useState(false)
  const t = (key) => translate(`resources.playlist.smart.${key}`)
  const finalName = name.trim() || (preset ? t(`presets.${preset}`) : '')

  const close = () => {
    setName('')
    setPreset(null)
    onClose()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const created = await createPlaylist(finalName, PRESETS[preset])
    setBusy(false)
    if (created) close()
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth="sm"
      aria-labelledby="create-playlist"
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle id="create-playlist">
          {translate('resources.playlist.actions.new')}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            variant="outlined"
            label={translate('resources.playlist.fields.name')}
            placeholder={preset ? finalName : ''}
            InputLabelProps={{ shrink: true }}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Typography className={classes.heading}>{t('fill')}</Typography>
          <div className={classes.chips}>
            {[null, ...Object.keys(PRESETS)].map((key) => (
              <Chip
                key={key || 'none'}
                label={t(key ? `presets.${key}` : 'empty')}
                color={preset === key ? 'primary' : 'default'}
                aria-pressed={preset === key}
                onClick={() => setPreset(key)}
              />
            ))}
          </div>
          <Typography
            variant="body2"
            color="textSecondary"
            className={classes.hint}
          >
            {t(
              preset === 'discover'
                ? 'discoverHint'
                : preset
                  ? 'presetHint'
                  : 'emptyHint',
            )}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            className={classes.rules}
            onClick={() => {
              close()
              redirect('/playlist/create')
            }}
          >
            {t('ownRules')}
          </Button>
          <Button onClick={close}>{translate('ra.action.cancel')}</Button>
          <Button
            type="submit"
            color="primary"
            variant="contained"
            disabled={!finalName || busy}
          >
            {translate('ra.action.create')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

CreatePlaylistDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
}

export default CreatePlaylistDialog
