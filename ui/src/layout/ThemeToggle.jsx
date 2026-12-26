import React, { forwardRef } from 'react'
import PropTypes from 'prop-types'
import { useDispatch } from 'react-redux'
import { useTranslate } from 'react-admin'
import {
  IconButton,
  ListItemIcon,
  MenuItem,
  Tooltip,
  useTheme,
} from '@material-ui/core'
import Brightness4Icon from '@material-ui/icons/Brightness4'
import Brightness7Icon from '@material-ui/icons/Brightness7'
import { changeTheme } from '../actions'

// Switches between the Dark and the Light theme, also when another theme was selected before.
const ThemeToggle = forwardRef(({ menuItem, className, onClick }, ref) => {
  const dispatch = useDispatch()
  const translate = useTranslate()
  const isDark = useTheme().palette.type === 'dark'
  const label = translate(isDark ? 'menu.lightMode' : 'menu.darkMode')
  const Icon = isDark ? Brightness7Icon : Brightness4Icon
  const toggle = () => {
    dispatch(changeTheme(isDark ? 'LightTheme' : 'DarkTheme'))
    onClick?.()
  }

  return menuItem ? (
    <MenuItem ref={ref} className={className} onClick={toggle}>
      <ListItemIcon style={{ minWidth: 40 }}>
        <Icon />
      </ListItemIcon>
      {label}
    </MenuItem>
  ) : (
    <Tooltip title={label}>
      <IconButton ref={ref} color="inherit" aria-label={label} onClick={toggle}>
        <Icon />
      </IconButton>
    </Tooltip>
  )
})

ThemeToggle.displayName = 'ThemeToggle'

ThemeToggle.propTypes = {
  menuItem: PropTypes.bool,
  className: PropTypes.string,
  onClick: PropTypes.func,
}

export default ThemeToggle
