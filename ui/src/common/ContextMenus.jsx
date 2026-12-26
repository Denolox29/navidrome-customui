import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { useDispatch } from 'react-redux'
import IconButton from '@material-ui/core/IconButton'
import Menu from '@material-ui/core/Menu'
import MoreVertIcon from '@material-ui/icons/MoreVert'
import { MdQuestionMark } from 'react-icons/md'
import {
  RiAddLine,
  RiDeleteBinLine,
  RiInformationLine,
  RiPencilLine,
  RiPlayFill,
  RiPlayList2Fill,
  RiPlayListAddFill,
  RiRefreshLine,
  RiShuffleLine,
  RiUserLine,
} from 'react-icons/ri'
import { makeStyles } from '@material-ui/core/styles'
import {
  Confirm,
  useDataProvider,
  useNotify,
  usePermissions,
  useRedirect,
  useRefresh,
  useTranslate,
} from 'react-admin'
import clsx from 'clsx'
import {
  playNext,
  addTracks,
  playTracks,
  shuffleTracks,
  openAddToPlaylist,
  openExtendedInfoDialog,
} from '../actions'
import { LoveButton } from './LoveButton'
import config from '../config'
import { MenuEntry } from './MenuEntry'
import { isCurrentPage, visibleOptions } from './menuOptions'
import { useRefreshMetadata } from './useRefreshMetadata'
import { useRightClickMenu } from './useRightClickMenu'
import { isWritable } from './playlistUtils'

const useStyles = makeStyles({
  noWrap: {
    whiteSpace: 'nowrap',
  },
  menu: {
    color: (props) => props.color,
  },
})

const MoreButton = ({ record, onClick, info, ...rest }) => {
  const handleClick = record.missing
    ? (e) => {
        e.preventDefault()
        info.action(record)
        e.stopPropagation()
      }
    : onClick
  return (
    <IconButton onClick={handleClick} size={'small'} {...rest}>
      {record?.missing ? (
        <MdQuestionMark fontSize={'large'} />
      ) : (
        <MoreVertIcon fontSize={'small'} />
      )}
    </IconButton>
  )
}

const ContextMenu = ({
  resource,
  showLove,
  record,
  color,
  className,
  songQueryParams,
  hideInfo,
  hideButton,
}) => {
  const classes = useStyles({ color })
  const dataProvider = useDataProvider()
  const dispatch = useDispatch()
  const translate = useTranslate()
  const notify = useNotify()
  const { permissions } = usePermissions()
  const refreshMetadata = useRefreshMetadata()
  const redirect = useRedirect()
  const reload = useRefresh()
  const [anchorEl, setAnchorEl] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const rightClick = useRightClickMenu(Boolean(record && !record.missing))

  const isPlaylist = resource === 'playlist'
  const canEdit = isPlaylist && isWritable(record?.ownerId)

  const artistPath = `/artist/${record?.albumArtistId}/show`

  const options = {
    play: {
      enabled: true,
      group: 'play',
      icon: <RiPlayFill />,
      needData: true,
      label: translate('resources.album.actions.playAll'),
      action: (data, ids) => dispatch(playTracks(data, ids)),
    },
    shuffle: {
      enabled: true,
      group: 'play',
      icon: <RiShuffleLine />,
      needData: true,
      label: translate('resources.album.actions.shuffle'),
      action: (data, ids) => dispatch(shuffleTracks(data, ids)),
    },
    playNext: {
      enabled: true,
      group: 'play',
      icon: <RiPlayList2Fill />,
      needData: true,
      label: translate('resources.album.actions.playNext'),
      action: (data, ids) => dispatch(playNext(data, ids)),
    },
    addToQueue: {
      enabled: true,
      group: 'play',
      icon: <RiPlayListAddFill />,
      needData: true,
      label: translate('resources.album.actions.addToQueue'),
      action: (data, ids) => dispatch(addTracks(data, ids)),
    },
    addToPlaylist: {
      enabled: true,
      group: 'collect',
      icon: <RiAddLine />,
      needData: true,
      label: translate('resources.album.actions.addToPlaylist'),
      action: (data, ids) =>
        dispatch(
          openAddToPlaylist({
            selectedIds: ids.map((id) => data[id].mediaFileId || id),
          }),
        ),
    },
    goToArtist: {
      enabled:
        resource === 'album' &&
        Boolean(record?.albumArtistId) &&
        record.albumArtistId !== config.variousArtistsId &&
        !isCurrentPage(artistPath),
      group: 'go',
      icon: <RiUserLine />,
      label: translate('resources.song.actions.goToArtist'),
      action: () => redirect(artistPath),
    },
    refresh: {
      enabled: permissions === 'admin' && !isPlaylist,
      group: 'info',
      icon: <RiRefreshLine />,
      label: translate('resources.album.actions.refresh'),
      action: (record) => refreshMetadata(resource, record.id),
    },
    info: {
      enabled: !hideInfo,
      group: 'info',
      icon: <RiInformationLine />,
      label: translate('resources.album.actions.info'),
      action: (record) => dispatch(openExtendedInfoDialog(record)),
    },
    edit: {
      enabled: canEdit,
      group: 'manage',
      icon: <RiPencilLine />,
      label: translate('ra.action.edit'),
      action: (record) => redirect(`/playlist/${record.id}`),
    },
    delete: {
      enabled: canEdit,
      group: 'manage',
      icon: <RiDeleteBinLine />,
      label: translate('ra.action.delete'),
      action: () => setConfirmDelete(true),
    },
  }

  const handleClick = (e) => {
    e.preventDefault()
    setAnchorEl(e.currentTarget)
    e.stopPropagation()
  }

  const handleDelete = () => {
    setConfirmDelete(false)
    dataProvider
      .delete('playlist', { id: record.id, previousData: record })
      .then(() => {
        notify('ra.notification.deleted', 'info', { smart_count: 1 })
        if (window.location.hash.startsWith(`#/playlist/${record.id}`)) {
          redirect('/playlist')
        }
        reload()
      })
      .catch(() => notify('ra.page.error', 'warning'))
  }

  const closeMenu = () => {
    setAnchorEl(null)
    rightClick.close()
  }

  const handleOnClose = (e) => {
    e.preventDefault()
    closeMenu()
    e.stopPropagation()
  }

  let extractSongsData = function (response) {
    const data = response.data.reduce(
      (acc, cur) => ({ ...acc, [cur.id]: cur }),
      {},
    )
    const ids = response.data.map((r) => r.id)
    return { data, ids }
  }

  const handleItemClick = (key, e) => {
    closeMenu()
    if (options[key].needData) {
      dataProvider
        .getList(isPlaylist ? 'playlistTrack' : 'song', songQueryParams)
        .then((response) => {
          let { data, ids } = extractSongsData(response)
          options[key].action(data, ids)
        })
        .catch(() => {
          notify('ra.page.error', 'warning')
        })
    } else {
      options[key].action(record)
    }

    e.stopPropagation()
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
      style={hideButton && { display: 'none' }}
    >
      <LoveButton
        record={record}
        resource={resource}
        visible={config.enableFavourites && showLove && present}
        color={color}
      />
      {!hideButton && (
        <MoreButton
          record={record}
          onClick={handleClick}
          info={options.info}
          aria-label="more"
          aria-controls="context-menu"
          aria-haspopup="true"
          className={classes.menu}
        />
      )}
      <Menu
        id="context-menu"
        anchorEl={anchorEl}
        keepMounted
        open={open}
        onClose={handleOnClose}
        onContextMenu={handleOnClose}
        {...rightClick.menuProps}
      >
        {visibleOptions(options).map(([key, { icon, label }, divider]) => (
          <MenuEntry
            key={key}
            icon={icon}
            label={label}
            divider={divider}
            onClick={(e) => handleItemClick(key, e)}
          />
        ))}
      </Menu>
      {canEdit && (
        // The dialog is outside the row, but React still sends its clicks to the row
        <span onClick={(e) => e.stopPropagation()}>
          <Confirm
            isOpen={confirmDelete}
            title={translate('ra.message.delete_title', {
              name: translate('resources.playlist.name', { smart_count: 1 }),
              id: record.name,
            })}
            content="ra.message.delete_content"
            onConfirm={handleDelete}
            onClose={() => setConfirmDelete(false)}
          />
        </span>
      )}
    </span>
  )
}

export const AlbumContextMenu = (props) =>
  props.record ? (
    <ContextMenu
      {...props}
      resource={'album'}
      songQueryParams={{
        pagination: { page: 1, perPage: -1 },
        sort: { field: 'album', order: 'ASC' },
        filter: {
          album_id: props.record.id,
          disc_number: props.discNumber,
          missing: false,
        },
      }}
    />
  ) : null

AlbumContextMenu.propTypes = {
  record: PropTypes.object,
  discNumber: PropTypes.number,
  color: PropTypes.string,
  showLove: PropTypes.bool,
}

AlbumContextMenu.defaultProps = {
  showLove: true,
  addLabel: true,
}

export const ArtistContextMenu = (props) =>
  props.record ? (
    <ContextMenu
      {...props}
      hideInfo={true}
      resource={'artist'}
      songQueryParams={{
        pagination: { page: 1, perPage: 200 },
        sort: {
          field: 'album',
          order: 'ASC',
        },
        filter: { album_artist_id: props.record.id, missing: false },
      }}
    />
  ) : null

ArtistContextMenu.propTypes = {
  record: PropTypes.object,
  color: PropTypes.string,
  showLove: PropTypes.bool,
}

ArtistContextMenu.defaultProps = {
  showLove: true,
  addLabel: true,
}

export const PlaylistContextMenu = (props) =>
  props.record ? (
    <ContextMenu
      {...props}
      hideInfo={true}
      showLove={false}
      resource={'playlist'}
      songQueryParams={{
        pagination: { page: 1, perPage: 0 },
        sort: { field: 'id', order: 'ASC' },
        filter: { playlist_id: props.record.id },
      }}
    />
  ) : null

PlaylistContextMenu.propTypes = {
  record: PropTypes.object,
  hideButton: PropTypes.bool,
}
