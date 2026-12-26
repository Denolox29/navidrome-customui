import React, { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { Chip } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import { useTranslate } from 'react-admin'
import { Link } from 'react-router-dom'

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(1),
    padding: theme.spacing(2, 2, 0),
    [theme.breakpoints.down('xs')]: {
      flexWrap: 'nowrap',
      // Scrolls inside the page instead of widening it
      boxSizing: 'border-box',
      width: 0,
      minWidth: '100%',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      padding: theme.spacing(1, 0.5, 0),
    },
  },
}))

// The row of views above a list. links maps each view to its address.
export const ListTabs = ({ links, current, onSelect }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const nav = useRef(null)

  useEffect(() => {
    nav.current
      ?.querySelector('[aria-current]')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [current])

  return (
    <nav ref={nav} className={classes.root}>
      {Object.entries(links).map(([type, to]) => (
        <Chip
          key={type}
          clickable
          component={Link}
          to={to}
          onClick={() => onSelect?.(type)}
          color={type === current ? 'primary' : 'default'}
          aria-current={type === current ? 'page' : undefined}
          label={translate(`resources.album.lists.${type}`)}
        />
      ))}
    </nav>
  )
}

ListTabs.propTypes = {
  links: PropTypes.objectOf(PropTypes.string).isRequired,
  current: PropTypes.string,
  onSelect: PropTypes.func,
}
