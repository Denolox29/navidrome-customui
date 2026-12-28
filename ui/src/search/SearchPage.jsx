import React from 'react'
import PropTypes from 'prop-types'
import {
  Title as RaTitle,
  useAuthenticated,
  useQuery,
  useTranslate,
} from 'react-admin'
import { Link } from 'react-router-dom'
import { Typography, useMediaQuery } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import { ArtworkAvatar, Draggable, SongSimpleList, Title } from '../common'
import { DraggableTypes } from '../consts'
import AlbumShelf from '../home/AlbumShelf'
import SearchBox from './SearchBox'
import { useSearchText } from './useSearchText'

const useStyles = makeStyles((theme) => ({
  // The layout grows with its content; this keeps the scrolling shelves inside the window
  root: {
    padding: theme.spacing(3),
    width: 0,
    minWidth: '100%',
    boxSizing: 'border-box',
  },
  heading: {
    fontSize: '1.4rem',
    fontWeight: 700,
    margin: theme.spacing(4, 0, 1),
  },
  artists: { display: 'flex', flexWrap: 'wrap', gap: theme.spacing(1) },
  artist: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    padding: theme.spacing(0.5, 2.5, 0.5, 0.5),
    borderRadius: 40,
    color: theme.palette.text.primary,
    textDecoration: 'none',
    backgroundColor: theme.palette.action.hover,
    '&:hover, &:focus-visible': {
      backgroundColor: theme.palette.action.selected,
    },
  },
}))

const useSearch = (resource, filter, sort, perPage) =>
  useQuery({
    type: 'getList',
    resource,
    payload: {
      pagination: { page: 1, perPage },
      sort: { field: sort, order: 'ASC' },
      filter: { ...filter, missing: false },
    },
  })

const Results = ({ text }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const plural = (resource) =>
    translate(`resources.${resource}.name`, { smart_count: 2 })
  const artists = useSearch('artist', { name: text }, 'name', 8)
  const songs = useSearch('song', { title: text }, 'title', 50)

  return (
    <>
      {artists.data?.length > 0 && (
        <section>
          <Typography component="h2" className={classes.heading}>
            {plural('artist')}
          </Typography>
          <div className={classes.artists}>
            {artists.data.map((artist) => (
              <Draggable
                key={artist.id}
                type={DraggableTypes.ARTIST}
                id={artist.id}
                component={Link}
                to={`/artist/${artist.id}/show`}
                className={classes.artist}
              >
                <ArtworkAvatar record={artist} />
                {artist.name}
              </Draggable>
            ))}
          </div>
        </section>
      )}
      <AlbumShelf
        title={plural('album')}
        sort="name"
        order="ASC"
        filter={{ name: text }}
      />
      {songs.data?.length > 0 && (
        <section>
          <Typography component="h2" className={classes.heading}>
            {plural('song')}
          </Typography>
          <SongSimpleList
            ids={songs.data.map((song) => song.id)}
            data={Object.fromEntries(songs.data.map((s) => [s.id, s]))}
            total={songs.data.length}
          />
        </section>
      )}
      {songs.loaded && songs.data?.length === 0 && !artists.data?.length && (
        <Typography className={classes.heading}>
          {translate('menu.noResults', { text })}
        </Typography>
      )}
    </>
  )
}

Results.propTypes = { text: PropTypes.string.isRequired }

const SearchPage = () => {
  useAuthenticated()
  const classes = useStyles()
  const text = useSearchText()
  const isXsmall = useMediaQuery((theme) => theme.breakpoints.down('xs'))
  return (
    <div className={classes.root}>
      <RaTitle title={<Title subTitle="ra.action.search" />} />
      {isXsmall && <SearchBox autoFocus />}
      {text && <Results text={text} />}
    </div>
  )
}

export default SearchPage
