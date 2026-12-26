import React, { useEffect, useState } from 'react'
import { useNotify, useTranslate } from 'react-admin'
import {
  FormControlLabel,
  FormHelperText,
  MenuItem,
  Switch,
  TextField,
} from '@material-ui/core'
import { useDirectDataProvider } from '../dataProvider'
import config from '../config'

const SECONDS = [0, 15, 30, 45, 60]

// Kept on the server, as they also apply to the mixes of other apps
export const SkipSettings = () => {
  const translate = useTranslate()
  const notify = useNotify()
  const dataProvider = useDirectDataProvider()
  const [settings, setSettings] = useState(null)

  useEffect(() => {
    let active = true
    dataProvider
      .getSkipSettings()
      .then(({ data }) => active && setSettings(data))
      .catch(() => active && notify('ra.page.error', { type: 'warning' }))
    return () => {
      active = false
    }
  }, [dataProvider, notify])

  const save = (change) => {
    const previous = settings
    const next = { ...settings, ...change }
    setSettings(next)
    dataProvider.saveSkipSettings(next).catch(() => {
      setSettings(previous)
      notify('ra.page.error', { type: 'warning' })
    })
  }

  return (
    <div>
      <TextField
        select
        id="skip-shorter-than"
        fullWidth
        variant="outlined"
        size="small"
        margin="dense"
        disabled={!settings}
        label={translate('menu.skip.shorterThan')}
        value={settings?.shorterThan ?? 0}
        onChange={(e) => save({ shorterThan: e.target.value })}
      >
        {SECONDS.map((seconds) => (
          <MenuItem key={seconds} value={seconds}>
            {seconds
              ? translate('menu.skip.seconds', { seconds })
              : translate('menu.skip.off')}
          </MenuItem>
        ))}
      </TextField>
      {config.enableStarRating && (
        <>
          <FormControlLabel
            control={
              <Switch
                id="hide-one-star"
                color="primary"
                disabled={!settings}
                checked={settings?.hideOneStar === true}
                onChange={(e) => save({ hideOneStar: e.target.checked })}
              />
            }
            label={translate('menu.skip.hideOneStar')}
          />
          <FormHelperText>
            {translate('menu.skip.hideOneStarHint')}
          </FormHelperText>
        </>
      )}
    </div>
  )
}
