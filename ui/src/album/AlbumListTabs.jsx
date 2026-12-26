import React from 'react'
import PropTypes from 'prop-types'
import { Chip } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import { useTranslate } from 'react-admin'
import { Link } from 'react-router-dom'
import albumLists from './albumLists'

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(1),
    padding: theme.spacing(2, 2, 0),
  },
}))

const AlbumListTabs = ({ current }) => {
  const classes = useStyles()
  const translate = useTranslate()
  return (
    <nav className={classes.root}>
      {Object.keys(albumLists).map((type) => (
        <Chip
          key={type}
          clickable
          component={Link}
          to={`/album/${type}`}
          color={type === current ? 'primary' : 'default'}
          aria-current={type === current ? 'page' : undefined}
          label={translate(`resources.album.lists.${type}`)}
        />
      ))}
    </nav>
  )
}

AlbumListTabs.propTypes = { current: PropTypes.string }

export default AlbumListTabs
