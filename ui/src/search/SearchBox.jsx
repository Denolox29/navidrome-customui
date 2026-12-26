import React, { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { useTranslate } from 'react-admin'
import { useHistory } from 'react-router-dom'
import { InputAdornment, InputBase } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import SearchIcon from '@material-ui/icons/Search'
import config from '../config'
import { useSearchText } from './useSearchText'

const useStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
    maxWidth: 440,
    height: 40,
    padding: theme.spacing(0, 2),
    borderRadius: 20,
    backgroundColor: theme.palette.action.selected,
    '& input::-webkit-search-cancel-button': { filter: 'grayscale(1)' },
    '&:focus-within': { boxShadow: `0 0 0 2px ${theme.palette.primary.main}` },
  },
}))

// The search text lives in the URL, so "back" returns to the results
const SearchBox = ({ className, autoFocus }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const history = useHistory()
  const query = useSearchText()
  const [text, setText] = useState(query)
  const timer = useRef()

  useEffect(() => setText(query), [query])
  useEffect(() => () => clearTimeout(timer.current), [])

  const go = (value) => {
    clearTimeout(timer.current)
    const to = `/search?q=${encodeURIComponent(value.trim())}`
    if (history.location.pathname === '/search') {
      history.replace(to)
    } else if (value.trim()) {
      history.push(to)
    }
  }

  return (
    <InputBase
      className={`${classes.root} ${className || ''}`}
      type="search"
      autoFocus={autoFocus}
      value={text}
      placeholder={translate('menu.search')}
      inputProps={{ 'aria-label': translate('menu.search') }}
      startAdornment={
        <InputAdornment position="start">
          <SearchIcon />
        </InputAdornment>
      }
      onChange={({ target }) => {
        setText(target.value)
        clearTimeout(timer.current)
        timer.current = setTimeout(
          () => go(target.value),
          config.uiSearchDebounceMs || 200,
        )
      }}
      onKeyDown={(e) => e.key === 'Enter' && go(text)}
    />
  )
}

SearchBox.propTypes = {
  className: PropTypes.string,
  autoFocus: PropTypes.bool,
}

export default SearchBox
