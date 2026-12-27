import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { useTranslate } from 'react-admin'
import { Typography } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import MusicNoteIcon from '@material-ui/icons/MusicNote'
import { useDirectDataProvider } from '../dataProvider'

const COVER_SIZE = 44

const useStyles = makeStyles((theme) => ({
  root: { padding: theme.spacing(1, 2) },
  heading: {
    fontSize: '1.1rem',
    fontWeight: 700,
    margin: theme.spacing(1),
  },
  list: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
    gap: theme.spacing(1, 2),
    listStyle: 'none',
    margin: 0,
    padding: theme.spacing(0, 1),
  },
  song: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    minWidth: 0,
  },
  cover: {
    width: COVER_SIZE,
    height: COVER_SIZE,
    flexShrink: 0,
    borderRadius: 4,
    objectFit: 'cover',
  },
  text: { minWidth: 0 },
}))

// Popular songs to discover. They are not in the library, so there is nothing to play or to open.
const ArtistMissingSongs = ({ artistId }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const dataProvider = useDirectDataProvider()
  const [songs, setSongs] = useState([])

  useEffect(() => {
    let current = true
    dataProvider
      .getMissingSongs(artistId)
      .then(({ data }) => current && setSongs(data))
      // Only a hint: without an answer from the music service the section stays away
      .catch(() => {})
    return () => {
      current = false
    }
  }, [dataProvider, artistId])

  if (!songs.length) return null

  return (
    <section className={classes.root}>
      <Typography component="h2" className={classes.heading}>
        {translate('resources.artist.message.notInLibrary')}
      </Typography>
      <ul className={classes.list}>
        {songs.map(({ title, album, coverUrl }) => (
          <li key={title} className={classes.song}>
            {coverUrl ? (
              <img
                src={coverUrl}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className={classes.cover}
              />
            ) : (
              <MusicNoteIcon color="disabled" className={classes.cover} />
            )}
            <div className={classes.text}>
              <Typography noWrap title={title}>
                {title}
              </Typography>
              <Typography
                variant="body2"
                color="textSecondary"
                noWrap
                title={album}
              >
                {album}
              </Typography>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

ArtistMissingSongs.propTypes = { artistId: PropTypes.string.isRequired }

export default ArtistMissingSongs
