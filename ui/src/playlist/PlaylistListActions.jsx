import React, { cloneElement, useState } from 'react'
import {
  Button,
  sanitizeListRestProps,
  TopToolbar,
  useTranslate,
} from 'react-admin'
import { useMediaQuery } from '@material-ui/core'
import AddIcon from '@material-ui/icons/Add'
import { ToggleFieldsMenu } from '../common'
import CreatePlaylistDialog from './CreatePlaylistDialog'

const PlaylistListActions = ({ className, ...rest }) => {
  const isNotSmall = useMediaQuery((theme) => theme.breakpoints.up('sm'))
  const translate = useTranslate()
  const [creating, setCreating] = useState(false)

  return (
    <TopToolbar className={className} {...sanitizeListRestProps(rest)}>
      {cloneElement(rest.filters, { context: 'button' })}
      <Button
        label={translate('resources.playlist.actions.new')}
        onClick={() => setCreating(true)}
      >
        <AddIcon />
      </Button>
      <CreatePlaylistDialog
        open={creating}
        onClose={() => setCreating(false)}
      />
      {isNotSmall && <ToggleFieldsMenu resource="playlist" />}
    </TopToolbar>
  )
}

export default PlaylistListActions
