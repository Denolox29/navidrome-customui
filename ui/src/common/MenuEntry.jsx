import React, { forwardRef } from 'react'
import PropTypes from 'prop-types'
import { ListItemIcon, MenuItem } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'

const useStyles = makeStyles({
  icon: { minWidth: 34, fontSize: 18 },
})

// `divider` draws a line below the entry, to close a group.
export const MenuEntry = forwardRef(({ icon, label, ...rest }, ref) => {
  const classes = useStyles()
  return (
    <MenuItem ref={ref} {...rest}>
      <ListItemIcon className={classes.icon}>{icon}</ListItemIcon>
      {label}
    </MenuItem>
  )
})

MenuEntry.displayName = 'MenuEntry'

MenuEntry.propTypes = {
  icon: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
}
