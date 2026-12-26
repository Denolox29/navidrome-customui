import React from 'react'
import PropTypes from 'prop-types'
import {
  Title as RaTitle,
  useAuthenticated,
  useQuery,
  useTranslate,
} from 'react-admin'
import { useHistory } from 'react-router-dom'
import { ButtonBase, Typography } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import CasinoIcon from '@material-ui/icons/Casino'
import FavoriteIcon from '@material-ui/icons/Favorite'
import ExploreIcon from '@material-ui/icons/Explore'
import config from '../config'
import { CoverThumb, PlaylistContextMenu, Title } from '../common'
import { useCreatePlaylist } from '../playlist/useCreatePlaylist'
import { PRESETS } from '../playlist/smartRules'
import AlbumShelf from './AlbumShelf'

const useStyles = makeStyles((theme) => ({
  // The layout grows with its content; this keeps the scrolling shelves inside the window
  root: {
    padding: theme.spacing(3),
    width: 0,
    minWidth: '100%',
    boxSizing: 'border-box',
  },
  tiles: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
    gap: theme.spacing(1.5),
  },
  tile: {
    width: '100%',
    height: 64,
    justifyContent: 'flex-start',
    borderRadius: 6,
    overflow: 'hidden',
    textAlign: 'left',
    fontFamily: 'inherit',
    fontSize: '0.95rem',
    backgroundColor: theme.palette.action.hover,
    '&:hover, &:focus-visible': {
      backgroundColor: theme.palette.action.selected,
    },
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 64,
    height: 64,
    flexShrink: 0,
    color: theme.palette.primary.main,
  },
  label: {
    fontWeight: 600,
    padding: theme.spacing(0, 1.5),
    overflow: 'hidden',
    display: '-webkit-box',
    '-webkit-line-clamp': 2,
    '-webkit-box-orient': 'vertical',
  },
  discover: {
    gridColumn: '1 / -1',
    height: 'auto',
    minHeight: 104,
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    '&:hover, &:focus-visible': {
      backgroundColor: theme.palette.primary.light,
    },
    '& $icon': { color: 'inherit', width: 104 },
    '& svg': { fontSize: 48 },
  },
  discoverText: { padding: theme.spacing(2, 2, 2, 0) },
  discoverTitle: { fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.2 },
}))

const Tile = ({ icon, label, onClick }) => {
  const classes = useStyles()
  return (
    <ButtonBase className={classes.tile} onClick={onClick}>
      <span className={classes.icon}>{icon}</span>
      <span className={classes.label}>{label}</span>
    </ButtonBase>
  )
}

Tile.propTypes = {
  icon: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
}

// One order per app start, so the shelf does not change each time the page opens
const seed = Math.random().toString()

const isDiscover = (pls) =>
  pls.ownerId === localStorage.getItem('userId') &&
  JSON.stringify(pls.rules || '').includes('"affinity"')

const Home = () => {
  useAuthenticated()
  const classes = useStyles()
  const translate = useTranslate()
  const history = useHistory()
  const createPlaylist = useCreatePlaylist()
  const { data: playlists, loaded } = useQuery({
    type: 'getList',
    resource: 'playlist',
    payload: {
      pagination: { page: 1, perPage: 100 },
      sort: { field: 'updated_at', order: 'DESC' },
      filter: {},
    },
  })
  const discover = playlists?.find(isDiscover)
  const albumList = (name) => translate(`resources.album.lists.${name}`)

  const openDiscover = () =>
    discover
      ? history.push(`/playlist/${discover.id}/show`)
      : createPlaylist(
          translate('resources.playlist.smart.presets.discover'),
          PRESETS.discover,
        )

  return (
    <div className={classes.root}>
      <RaTitle title={<Title subTitle="menu.home" />} />
      <div className={classes.tiles}>
        <ButtonBase
          className={`${classes.tile} ${classes.discover}`}
          disabled={!loaded}
          onClick={openDiscover}
        >
          <span className={classes.icon}>
            <ExploreIcon />
          </span>
          <span className={classes.discoverText}>
            <Typography component="span" className={classes.discoverTitle}>
              {translate('resources.playlist.smart.presets.discover')}
            </Typography>
            <Typography component="div" variant="body2">
              {translate('resources.playlist.smart.discoverHint')}
            </Typography>
          </span>
        </ButtonBase>
        <Tile
          icon={<CasinoIcon />}
          label={translate('menu.randomSongs')}
          onClick={() => history.push('/song?sort=random&order=ASC&filter={}')}
        />
        {config.enableFavourites && (
          <Tile
            icon={<FavoriteIcon />}
            label={translate('menu.favouriteSongs')}
            onClick={() =>
              history.push(
                '/song?sort=starred_at&order=DESC&filter={"starred":true}',
              )
            }
          />
        )}
        {playlists
          ?.filter((pls) => pls !== discover)
          .slice(0, 6)
          .map((pls) => (
            <div key={pls.id} data-context-area>
              <Tile
                icon={<CoverThumb record={pls} size={64} />}
                label={pls.name}
                onClick={() => history.push(`/playlist/${pls.id}/show`)}
              />
              <PlaylistContextMenu record={pls} hideButton />
            </div>
          ))}
      </div>
      <AlbumShelf
        title={albumList('recentlyPlayed')}
        to="/album/recentlyPlayed"
        sort="play_date"
        filter={{ recently_played: true }}
      />
      <AlbumShelf
        title={albumList('recentlyAdded')}
        to="/album/recentlyAdded"
        sort="recently_added"
      />
      <AlbumShelf
        title={translate('menu.randomAlbums')}
        to="/album/random"
        sort="random"
        order="ASC"
        filter={{ seed }}
      />
      <AlbumShelf
        title={albumList('mostPlayed')}
        to="/album/mostPlayed"
        sort="play_count"
        filter={{ recently_played: true }}
      />
    </div>
  )
}

export default Home
