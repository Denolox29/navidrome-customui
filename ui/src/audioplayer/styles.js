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
    color: theme.palette.text.primary,
    '& a': { color: 'inherit', textDecoration: 'none' },
    '& a:hover, & a:focus-visible': { textDecoration: 'underline' },
  },
  songTitle: { ...ellipsis, fontWeight: 600 },
  songInfo: {
    ...ellipsis,
    fontSize: '0.875em',
    color: theme.palette.text.secondary,
    // The artist links come in a block of their own
    '& div': { display: 'inline' },
  },
}))

export default useStyle
