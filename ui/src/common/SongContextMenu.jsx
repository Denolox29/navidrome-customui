import React, { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { useDispatch } from 'react-redux'
import {
  useNotify,
  usePermissions,
  useTranslate,
  useDataProvider,
} from 'react-admin'
import { IconButton, Menu, MenuItem } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import MoreVertIcon from '@material-ui/icons/MoreVert'
import { MdQuestionMark } from 'react-icons/md'
import {
  RiAddLine,
  RiAlbumLine,
  RiDeleteBinLine,
  RiEyeLine,
  RiEyeOffLine,
  RiInformationLine,
  RiPlayFill,
  RiPlayList2Fill,
  RiPlayListAddFill,
  RiPlayListLine,
  RiSparklingLine,
  RiUserLine,
} from 'react-icons/ri'
import clsx from 'clsx'
import {
  playNext,
  addTracks,
  setTrack,
  openAddToPlaylist,
  openExtendedInfoDialog,
} from '../actions'
import { LoveButton } from './LoveButton'
import config from '../config'
import { playSimilar } from './playbackActions.js'
import { MenuEntry } from './MenuEntry'
import { RatingMenuEntry } from './RatingMenuEntry'
import { isCurrentPage, visibleOptions } from './menuOptions'
import { useRedirect } from 'react-admin'
import { useRightClickMenu } from './useRightClickMenu'
import { useToggleHidden } from './useToggleHidden'

const useStyles = makeStyles({
  noWrap: {
    whiteSpace: 'nowrap',
  },
})

const MoreButton = ({ record, onClick, info }) => {
  const handleClick = record.missing
    ? (e) => {
        info.action(record)
        e.stopPropagation()
      }
    : onClick
  return (
    <IconButton onClick={handleClick} size={'small'}>
      {record?.missing ? (
        <MdQuestionMark fontSize={'large'} />
      ) : (
        <MoreVertIcon fontSize={'small'} />
      )}
    </IconButton>
  )
}

export const SongContextMenu = ({
  resource,
  record,
  showLove,
  onAddToPlaylist,
  onRemoveFromPlaylist,
  className,
  playerMenu,
}) => {
  const classes = useStyles()
  const dispatch = useDispatch()
  const translate = useTranslate()
  const notify = useNotify()
  const dataProvider = useDataProvider()
  const [anchorEl, setAnchorEl] = useState(null)
  const [playlistAnchorEl, setPlaylistAnchorEl] = useState(null)
  const [playlists, setPlaylists] = useState([])
  const [playlistsLoaded, setPlaylistsLoaded] = useState(false)
  const { permissions } = usePermissions()
  const redirect = useRedirect()
  const [hidden, toggleHidden] = useToggleHidden(record)
  const albumPath = `/album/${record?.albumId}/show`
  const artistPath = `/artist/${record?.artistId}/show`

  const options = {
    playNow: {
      enabled: !playerMenu || Boolean(playerMenu.onPlay),
      group: 'play',
      icon: <RiPlayFill />,
      label: translate('resources.song.actions.playNow'),
      action: playerMenu?.onPlay || ((record) => dispatch(setTrack(record))),
    },
    playNext: {
      enabled: !playerMenu || Boolean(playerMenu.onPlayNext),
      group: 'play',
      icon: <RiPlayList2Fill />,
      label: translate('resources.song.actions.playNext'),
      action:
        playerMenu?.onPlayNext ||
        ((record) => dispatch(playNext({ [record.id]: record }))),
    },
    removeFromQueue: {
      enabled: Boolean(playerMenu?.onRemove),
      group: 'play',
      icon: <RiDeleteBinLine />,
      label: translate('resources.song.actions.removeFromQueue'),
      action: () => playerMenu.onRemove(),
    },
    addToQueue: {
      enabled: !playerMenu,
      group: 'play',
      icon: <RiPlayListAddFill />,
      label: translate('resources.song.actions.addToQueue'),
      action: (record) => dispatch(addTracks({ [record.id]: record })),
    },
    instantMix: {
      enabled: config.enableExternalServices,
      group: 'play',
      icon: <RiSparklingLine />,
      label: translate('resources.song.actions.instantMix'),
      action: async (record) => {
        notify('message.startingInstantMix', { type: 'info' })
        try {
          const id = record.mediaFileId || record.id
          await playSimilar(dispatch, notify, id, {
            seedRecord: record,
            shuffle: false,
          })
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error('Error starting instant mix:', e)
          notify('ra.page.error', { type: 'warning' })
        }
      },
    },
    addToPlaylist: {
      enabled: true,
      group: 'collect',
      icon: <RiAddLine />,
      label: translate('resources.song.actions.addToPlaylist'),
      action: (record) =>
        dispatch(
          openAddToPlaylist({
            selectedIds: [record.mediaFileId || record.id],
            onSuccess: (id) => onAddToPlaylist(id),
          }),
        ),
    },
    removeFromPlaylist: {
      enabled: Boolean(onRemoveFromPlaylist),
      group: 'collect',
      icon: <RiDeleteBinLine />,
      label: translate('resources.song.actions.removeFromPlaylist'),
      action: (record) => onRemoveFromPlaylist(record),
    },
    rating: {
      enabled: config.enableStarRating && !record?.missing,
      group: 'collect',
    },
    toggleHidden: {
      enabled: !record?.missing,
      group: 'collect',
      icon: hidden ? <RiEyeLine /> : <RiEyeOffLine />,
      label: translate(`resources.song.actions.${hidden ? 'show' : 'hide'}`),
      action: toggleHidden,
    },
    goToAlbum: {
      enabled: Boolean(record?.albumId) && !isCurrentPage(albumPath),
      group: 'go',
      icon: <RiAlbumLine />,
      label: translate('resources.song.actions.goToAlbum'),
      action: () => redirect(albumPath),
    },
    goToArtist: {
      enabled:
        Boolean(record?.artistId) &&
        record.artistId !== config.variousArtistsId &&
        !isCurrentPage(artistPath),
      group: 'go',
      icon: <RiUserLine />,
      label: translate('resources.song.actions.goToArtist'),
      action: () => redirect(artistPath),
    },
    showInPlaylist: {
      enabled: playlists.length > 0,
      group: 'go',
      icon: <RiPlayListLine />,
      label: translate('resources.song.actions.showInPlaylist') + ' ►',
      action: (record, e) => {
        setPlaylistAnchorEl(e.currentTarget)
      },
    },
    info: {
      enabled: true,
      group: 'info',
      icon: <RiInformationLine />,
      label: translate('resources.song.actions.info'),
      action: async (record) => {
        let fullRecord = record
        if (permissions === 'admin' && !record.missing) {
          try {
            let id = record.mediaFileId ?? record.id
            const data = await dataProvider.inspect(id)
            fullRecord = { ...record, rawTags: data.data.rawTags }
          } catch (error) {
            notify(
              translate('ra.notification.http_error') + ': ' + error.message,
              {
                type: 'warning',
                multiLine: true,
                duration: 0,
              },
            )
          }
        }

        dispatch(openExtendedInfoDialog(fullRecord))
      },
    },
  }

  const loadPlaylists = () => {
    if (!playlistsLoaded) {
      const id = record.mediaFileId || record.id
      dataProvider
        .getPlaylists(id)
        .then((res) => {
          setPlaylists(res.data)
          setPlaylistsLoaded(true)
        })
        .catch((error) => {
          // eslint-disable-next-line no-console
          console.error('Failed to fetch playlists:', error)
          setPlaylists([])
          setPlaylistsLoaded(true)
        })
    }
  }

  // The playlists arrive after the menu is open and add an entry: keep it inside the window
  const menuAction = useRef(null)
  useEffect(() => {
    if (playlists.length) menuAction.current?.updatePosition()
  }, [playlists])

  // The player opens the menu itself
  useEffect(() => {
    if (playerMenu) loadPlaylists()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const rightClick = useRightClickMenu(
    Boolean(record && !record.missing && !playerMenu),
    loadPlaylists,
  )

  const closeMenu = () => {
    setAnchorEl(null)
    rightClick.close()
    playerMenu?.onClose()
  }

  const handleClick = (e) => {
    setAnchorEl(e.currentTarget)
    loadPlaylists()
    e.stopPropagation()
  }

  const handleItemClick = (key, e) => {
    e.preventDefault()
    const action = options[key].action

    if (key === 'showInPlaylist') {
      // For showInPlaylist, we keep the main menu open and show submenu
      action(record, e)
    } else {
      // For other actions, close the main menu
      closeMenu()
      action(record)
    }
    e.stopPropagation()
  }

  const handlePlaylistClose = (e) => {
    setPlaylistAnchorEl(null)
    if (e) {
      e.stopPropagation()
    }
  }

  const handleMainMenuClose = (e) => {
    closeMenu()
    setPlaylistAnchorEl(null) // Close both menus
    e.preventDefault()
    e.stopPropagation()
  }

  const handlePlaylistClick = (id, e) => {
    e.stopPropagation()
    handlePlaylistClose()
    closeMenu()
    redirect(`/playlist/${id}/show`)
  }

  const open = Boolean(anchorEl)

  if (!record) {
    return null
  }

  const present = !record.missing

  return (
    <span
      ref={rightClick.ref}
      className={clsx(classes.noWrap, className)}
      style={playerMenu && { display: 'none' }}
    >
      {present && (
        <IconButton
          size="small"
          title={options.addToQueue.label}
          onClick={(e) => {
            e.stopPropagation()
            options.addToQueue.action(record)
          }}
        >
          <RiPlayListAddFill size={18} />
        </IconButton>
      )}
      <LoveButton
        record={record}
        resource={resource}
        visible={config.enableFavourites && showLove && present}
      />
      <MoreButton record={record} onClick={handleClick} info={options.info} />
      <Menu
        id={'menu' + record.id}
        action={menuAction}
        anchorEl={anchorEl}
        open={open}
        onClose={handleMainMenuClose}
        onContextMenu={handleMainMenuClose}
        {...rightClick.menuProps}
        {...playerMenu?.menuProps}
      >
        {visibleOptions(options).map(([key, { icon, label }, divider]) =>
          key === 'rating' ? (
            <RatingMenuEntry key={key} record={record} divider={divider} />
          ) : (
            <MenuEntry
              key={key}
              icon={icon}
              label={label}
              divider={divider}
              onClick={(e) => handleItemClick(key, e)}
            />
          ),
        )}
      </Menu>
      <Menu
        anchorEl={playlistAnchorEl}
        open={Boolean(playlistAnchorEl)}
        onClose={handlePlaylistClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        {playlists.map((p) => (
          <MenuItem key={p.id} onClick={(e) => handlePlaylistClick(p.id, e)}>
            {p.name}
          </MenuItem>
        ))}
      </Menu>
    </span>
  )
}

SongContextMenu.propTypes = {
  resource: PropTypes.string.isRequired,
  record: PropTypes.object.isRequired,
  onAddToPlaylist: PropTypes.func,
  onRemoveFromPlaylist: PropTypes.func,
  // Set by the player: the menu is open at `menuProps`, and its play actions work on the queue
  playerMenu: PropTypes.shape({
    menuProps: PropTypes.object.isRequired,
    onPlay: PropTypes.func,
    onPlayNext: PropTypes.func,
    onRemove: PropTypes.func,
    onClose: PropTypes.func.isRequired,
  }),
  showLove: PropTypes.bool,
}

SongContextMenu.defaultProps = {
  onAddToPlaylist: () => {},
  record: {},
  resource: 'song',
  showLove: true,
  addLabel: true,
}
