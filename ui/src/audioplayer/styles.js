import { makeStyles } from '@material-ui/core/styles'

const ellipsis = {
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}

const useStyle = makeStyles((theme) => ({
  audioTitle: {
    display: 'block',
    minWidth: 0,
    textDecoration: 'none',
    color: theme.palette.text.primary,
  },
  songTitle: { ...ellipsis, fontWeight: 600 },
  songInfo: {
    ...ellipsis,
    fontSize: '0.875em',
    color: theme.palette.text.secondary,
  },
}))

export default useStyle
