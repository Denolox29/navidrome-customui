import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  useDataProvider,
  useNotify,
  useRefresh,
  useTranslate,
} from 'react-admin'
import { useDirectDataProvider } from '../dataProvider'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  makeStyles,
} from '@material-ui/core'
import {
  closeAddToPlaylist,
  closeDuplicateSongDialog,
  openDuplicateSongWarning,
} from '../actions'
import { SelectPlaylistInput } from './SelectPlaylistInput'
import DuplicateSongDialog from './DuplicateSongDialog'

const useStyles = makeStyles({
  content: {
    height: '24em',
    overflow: 'hidden',
  },
})

// One click on a playlist adds the songs. It asks only when some of them are already there.
export const AddToPlaylistDialog = () => {
  const classes = useStyles()
  const { open, selectedIds, onSuccess, duplicateSong, duplicateIds } =
    useSelector((state) => state.addToPlaylistDialog)
  const dispatch = useDispatch()
  const translate = useTranslate()
  const notify = useNotify()
  const refresh = useRefresh()
  const [playlist, setPlaylist] = useState(null)
  const [busy, setBusy] = useState(false)
  const dataProvider = useDataProvider()
  const directDataProvider = useDirectDataProvider()

  const handleClose = () => {
    dispatch(closeDuplicateSongDialog())
    dispatch(closeAddToPlaylist())
  }

  const add = async (target, ids) => {
    if (ids.length) {
      await dataProvider.create('playlistTrack', {
        data: { ids },
        filter: { playlist_id: target.id },
      })
    }
    notify('message.songsAddedToPlaylist', {
      messageArgs: { smart_count: ids.length },
    })
    handleClose()
    onSuccess && onSuccess(target, ids.length)
    refresh()
  }

  // Keeps the dialog open on an error, so the choice can be repeated
  const run = async (action) => {
    setBusy(true)
    try {
      await action()
    } catch (e) {
      notify('ra.page.error', { type: 'warning' })
    } finally {
      setBusy(false)
    }
  }

  const handleSelect = (target) =>
    run(async () => {
      if (!target.id) {
        const { data } = await dataProvider.create('playlist', {
          data: { name: target.name },
        })
        return add(data, selectedIds)
      }
      const { data } = await directDataProvider.getPlaylistTracks(target.id)
      const existing = new Set((data || []).map((track) => track.mediaFileId))
      const duplicates = selectedIds.filter((id) => existing.has(id))
      if (duplicates.length) {
        setPlaylist(target)
        dispatch(openDuplicateSongWarning(duplicates))
        return undefined
      }
      return add(target, selectedIds)
    })

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="form-dialog-new-playlist"
        fullWidth={true}
        maxWidth={'xs'}
      >
        <DialogTitle id="form-dialog-new-playlist">
          {translate('resources.song.actions.addToPlaylist')}
        </DialogTitle>
        <DialogContent className={classes.content}>
          <SelectPlaylistInput onSelect={handleSelect} disabled={busy} />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>{translate('ra.action.cancel')}</Button>
        </DialogActions>
      </Dialog>
      <DuplicateSongDialog
        open={duplicateSong}
        handleClickClose={() => dispatch(closeDuplicateSongDialog())}
        handleSubmit={() => run(() => add(playlist, selectedIds))}
        handleSkip={() =>
          run(() =>
            add(
              playlist,
              selectedIds.filter((id) => !duplicateIds.includes(id)),
            ),
          )
        }
      />
    </>
  )
}
