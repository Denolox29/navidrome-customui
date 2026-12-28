import React, { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useTranslate } from 'react-admin'
import { IconButton, Typography } from '@material-ui/core'
import { alpha, makeStyles } from '@material-ui/core/styles'
import CloseIcon from '@material-ui/icons/Close'
import DeleteSweepIcon from '@material-ui/icons/DeleteSweep'
import DragHandleIcon from '@material-ui/icons/DragHandle'
import clsx from 'clsx'
import { RiSaveLine } from 'react-icons/ri'
import { openSaveQueueDialog } from '../actions'
import { Draggable, menuAt, SongContextMenu } from '../common'
import { DraggableTypes } from '../consts'
import { formatDuration } from '../utils'
import { AutoplaySelect } from './AutoplaySelect'

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    padding: theme.spacing(1, 1, 1, 2),
  },
  footer: { padding: theme.spacing(0.5, 2, 1) },
  title: { flex: 1, fontWeight: 600 },
  list: {
    flex: 1,
    overflowY: 'auto',
    listStyle: 'none',
    margin: 0,
    padding: theme.spacing(0, 1, 1),
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    borderRadius: 8,
    '&:hover': { backgroundColor: theme.palette.action.hover },
  },
  current: {
    backgroundColor: alpha(theme.palette.primary.main, 0.18),
  },
  handle: { cursor: 'grab', touchAction: 'none', color: 'inherit' },
  source: { flex: 1, minWidth: 0 },
  track: {
    width: '100%',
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
  cover: { width: 40, height: 40, borderRadius: 4, objectFit: 'cover' },
  text: { minWidth: 0, flex: 1 },
}))

const QueuePanel = ({ engine, queue, playId }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const dispatch = useDispatch()
  const currentRef = useRef(null)
  // One menu for all rows, as the queue can be long: { track, menuProps }
  const [menu, setMenu] = useState(null)

  useEffect(() => {
    engine.initSortableAudioLists()
    currentRef.current?.scrollIntoView({ block: 'center' })
  }, [engine])

  const openMenu = (e, track) => {
    e.stopPropagation()
    if (track.isRadio || !track.song) return
    e.preventDefault()
    setMenu({ track, menuProps: menuAt(e) })
  }

  const moveNext = (id) => {
    const from = queue.findIndex((track) => track.__PLAYER_KEY__ === id)
    const current = queue.findIndex((track) => track.__PLAYER_KEY__ === playId)
    // A track from above the current one moves the current one up by one
    engine.moveTrack(from, from < current ? current : current + 1)
  }

  const menuId = menu?.track.__PLAYER_KEY__

  const handleKeyDown = (e, oldIndex) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key]
    const newIndex = oldIndex + step
    if (step && newIndex >= 0 && newIndex < queue.length) {
      e.preventDefault()
      engine.moveTrack(oldIndex, newIndex)
    }
  }

  return (
    <div className={classes.root}>
      <div className={classes.header}>
        <Typography component="h2" className={classes.title}>
          {translate('player.playListsText')} ({queue.length})
        </Typography>
        <IconButton
          color="inherit"
          title={translate('resources.playlist.actions.saveQueue')}
          onClick={() => dispatch(openSaveQueueDialog())}
          disabled={queue.some((track) => track.isRadio)}
          data-testid="save-queue-button"
        >
          <RiSaveLine size={20} />
        </IconButton>
        <IconButton
          color="inherit"
          title={translate('player.removeAudioListsText')}
          onClick={engine.onDestroyPlayer}
        >
          <DeleteSweepIcon />
        </IconButton>
      </div>
      {/* The library finds the sortable list by this class name */}
      <ul className={clsx('audio-lists-panel-content-wrap', classes.list)}>
        {queue.map((track, index) => {
          const id = track.__PLAYER_KEY__
          const isCurrent = id === playId
          return (
            <li
              key={id}
              ref={isCurrent ? currentRef : undefined}
              className={clsx(classes.item, isCurrent && classes.current)}
              aria-current={isCurrent || undefined}
              onContextMenu={(e) => openMenu(e, track)}
            >
              <IconButton
                size="small"
                className={clsx('queue-handle', classes.handle)}
                title={translate('player.reorderText')}
                onKeyDown={(e) => handleKeyDown(e, index)}
              >
                <DragHandleIcon fontSize="small" />
              </IconButton>
              <Draggable
                type={DraggableTypes.SONG}
                id={track.isRadio ? undefined : track.trackId}
                className={classes.source}
              >
                <button
                  type="button"
                  className={classes.track}
                  onClick={() => engine.audioListsPlay(id)}
                >
                  <img
                    className={classes.cover}
                    src={track.cover}
                    alt=""
                    loading="lazy"
                  />
                  <span className={classes.text}>
                    <Typography component="span" display="block" noWrap>
                      {track.name}
                    </Typography>
                    <Typography
                      component="span"
                      display="block"
                      variant="body2"
                      color="textSecondary"
                      noWrap
                    >
                      {track.singer}
                    </Typography>
                  </span>
                  {track.duration > 0 && (
                    <Typography variant="body2" color="textSecondary">
                      {formatDuration(track.duration)}
                    </Typography>
                  )}
                </button>
              </Draggable>
              <IconButton
                size="small"
                color="inherit"
                title={translate('player.clickToDeleteText', {
                  name: track.name,
                })}
                onClick={() => engine.removeTrack(id)}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </li>
          )
        })}
      </ul>
      <div className={classes.footer}>
        <AutoplaySelect id="queue-autoplay" fullWidth />
      </div>
      {menu && (
        <SongContextMenu
          key={menuId}
          record={menu.track.song}
          playerMenu={{
            menuProps: menu.menuProps,
            onClose: () => setMenu(null),
            onPlay: () => engine.audioListsPlay(menuId),
            onPlayNext: menuId === playId ? undefined : () => moveNext(menuId),
            onRemove: () => engine.removeTrack(menuId),
          }}
        />
      )}
    </div>
  )
}

export default React.memo(QueuePanel)
