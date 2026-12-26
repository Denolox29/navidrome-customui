import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { useDispatch } from 'react-redux'
import { useDataProvider, useTranslate, useVersion } from 'react-admin'
import { Typography } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import { playTracks } from '../actions'
import { SongRow } from '../common'
import { loadTopSongs, TOP_SONGS } from './topSongs'

const ROW_HEIGHT = 56

const useStyles = makeStyles((theme) => ({
  root: {
    boxSizing: 'border-box',
    width: 0,
    minWidth: '100%',
    padding: theme.spacing(1, 2),
    [theme.breakpoints.down('xs')]: { padding: theme.spacing(1) },
  },
  heading: {
    fontSize: '1.4rem',
    fontWeight: 700,
    margin: theme.spacing(1, 1, 1),
  },
  // Two columns, filled from top to bottom
  list: {
    display: 'grid',
    gridAutoFlow: 'column',
    gridTemplateRows: (props) => `repeat(${props.rows}, ${ROW_HEIGHT}px)`,
    gridAutoColumns: 'minmax(0, 1fr)',
    columnGap: theme.spacing(3),
    listStyle: 'none',
    margin: 0,
    padding: 0,
    [theme.breakpoints.down('sm')]: {
      gridAutoFlow: 'row',
      gridTemplateRows: 'none',
      gridAutoRows: ROW_HEIGHT,
      minHeight: (props) => props.count * ROW_HEIGHT,
    },
  },
}))

const ArtistTopSongs = ({ artist }) => {
  const translate = useTranslate()
  const dispatch = useDispatch()
  const dataProvider = useDataProvider()
  const version = useVersion()
  const [songs, setSongs] = useState(null)
  // The place is kept free while the songs load, so the albums below do not jump
  const count =
    songs?.length ??
    Math.min(TOP_SONGS, artist.stats?.maincredit?.songCount || 0)
  const classes = useStyles({
    count,
    rows: Math.max(1, Math.min(count, TOP_SONGS / 2)),
  })
  const { id, name } = artist

  useEffect(() => {
    let current = true
    loadTopSongs(dataProvider, { id, name })
      .then((loaded) => current && setSongs(loaded))
      .catch(() => current && setSongs([]))
    return () => {
      current = false
    }
  }, [dataProvider, id, name, version])

  if (!count) return null

  const play = (songId) => {
    const data = Object.fromEntries(songs.map((song) => [song.id, song]))
    dispatch(playTracks(data, Object.keys(data), songId))
  }

  return (
    <section className={classes.root}>
      <Typography component="h2" className={classes.heading}>
        {translate('resources.artist.actions.topSongs')}
      </Typography>
      <ol className={classes.list}>
        {songs?.map((song, i) => (
          <SongRow
            key={song.id}
            song={song}
            lead={i + 1}
            leadWidth={20}
            secondary={song.album}
            onPlay={() => play(song.id)}
          />
        ))}
      </ol>
    </section>
  )
}

ArtistTopSongs.propTypes = { artist: PropTypes.object.isRequired }

export default ArtistTopSongs
