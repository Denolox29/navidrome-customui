import stylesheet from './dark.css.js'
import { modernTheme } from './modern'

// The accent is the colour of the rating stars, so what is active and what is rated speak the
// same language.
export default modernTheme({
  themeName: 'Dark',
  type: 'dark',
  stylesheet,
  accent: '#ffb83d',
  accentHover: '#ffcb70',
  onAccent: '#1c1300',
  shell: '#000000',
  panel: '#17171c',
  raised: '#25252d',
  popup: '#25252d',
  chip: '#33333d',
  chipHover: '#42424e',
  text: '#ffffff',
  muted: '#a8a8b3',
  scrollbar: '#4a4a55',
  shadow: 'rgba(0, 0, 0, 0.6)',
})
