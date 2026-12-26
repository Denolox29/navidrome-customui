import { modernTheme } from './modern'

// The amber of the dark theme cannot be read on white, so the accent is a deeper orange here.
export default modernTheme({
  themeName: 'Light',
  type: 'light',
  accent: '#b45309',
  accentHover: '#964407',
  onAccent: '#ffffff',
  shell: '#e6e6eb',
  panel: '#ffffff',
  raised: '#f0f0f4',
  popup: '#ffffff',
  chip: '#e6e6eb',
  chipHover: '#d6d6de',
  text: '#17171c',
  muted: '#5b5b68',
  scrollbar: '#b4b4c0',
  shadow: 'rgba(23, 23, 28, 0.25)',
})
