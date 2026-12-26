import React from 'react'
import PropTypes from 'prop-types'
import { useQuery, useTranslate } from 'react-admin'
import { Link } from 'react-router-dom'
import { Typography } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import { AlbumGridTile } from '../album/AlbumGridView'

const useStyles = makeStyles((theme) => ({
  root: { marginTop: theme.spacing(4) },
  header: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: theme.spacing(2),
  },
  heading: { fontSize: '1.4rem', fontWeight: 700 },
  all: {
    color: theme.palette.text.secondary,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    '&:hover': { textDecoration: 'underline' },
  },
  row: {
    display: 'grid',
    gridAutoFlow: 'column',
    gridAutoColumns: 'minmax(150px, 190px)',
    gap: theme.spacing(2),
    margin: 0,
    padding: theme.spacing(1.5, 0),
    listStyle: 'none',
    overflowX: 'auto',
    scrollSnapType: 'x proximity',
    '& > li': { scrollSnapAlign: 'start', minWidth: 0 },
  },
}))

// A row of albums that scrolls sideways. It is left out when there is nothing to show.
const AlbumShelf = ({ title, to, sort, order = 'DESC', filter = {} }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const { data } = useQuery({
    type: 'getList',
    resource: 'album',
    payload: {
      pagination: { page: 1, perPage: 15 },
      sort: { field: sort, order },
      filter: { ...filter, missing: false },
    },
  })
  if (!data?.length) return null

  return (
    <section className={classes.root}>
      <div className={classes.header}>
        <Typography component="h2" className={classes.heading}>
          {title}
        </Typography>
        {to && (
          <Link to={to} className={classes.all}>
            {translate('menu.showAll')}
          </Link>
        )}
      </div>
      <ul className={classes.row}>
        {data.map((record) => (
          <li key={record.id}>
            <AlbumGridTile record={record} basePath="/album" showArtist />
          </li>
        ))}
      </ul>
    </section>
  )
}

AlbumShelf.propTypes = {
  title: PropTypes.string.isRequired,
  to: PropTypes.string,
  sort: PropTypes.string.isRequired,
  order: PropTypes.string,
  filter: PropTypes.object,
}

export default AlbumShelf
