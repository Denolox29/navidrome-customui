import React, { useEffect, useRef, useState } from 'react'
import { useTranslate } from 'react-admin'
import { CircularProgress, Typography } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import clsx from 'clsx'
import subsonic from '../subsonic'
import { activeLine, parseLyrics } from './lyrics'

const useStyles = makeStyles((theme) => ({
  root: {
    position: 'relative',
    height: '100%',
    overflowY: 'auto',
    boxSizing: 'border-box',
    padding: theme.spacing(3),
  },
  line: {
    display: 'block',
    width: '100%',
    border: 0,
    background: 'none',
    color: 'inherit',
    font: 'inherit',
    fontSize: '1.35rem',
    fontWeight: 600,
    lineHeight: 1.35,
    textAlign: 'left',
    padding: theme.spacing(0.75, 0),
    minHeight: '1.35em',
  },
  synced: {
    cursor: 'pointer',
    opacity: 0.55,
    transition: 'opacity 200ms',
    '&:hover': { opacity: 0.8 },
  },
  active: { opacity: '1 !important' },
}))

const LyricsPanel = ({ engine, trackId, isRadio, currentTime }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const [lyrics, setLyrics] = useState(null)
  const rootRef = useRef(null)
  const activeRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    setLyrics(null)
    const request =
      isRadio || !trackId ? Promise.resolve() : subsonic.getLyrics(trackId)
    request
      .catch(() => undefined)
      .then((list) => !cancelled && setLyrics(parseLyrics(list)))
    return () => {
      cancelled = true
    }
  }, [trackId, isRadio])

  const active = lyrics?.synced ? activeLine(lyrics.lines, currentTime) : -1

  useEffect(() => {
    const root = rootRef.current
    const line = activeRef.current
    if (root && line) {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      root.scrollTo({
        top: line.offsetTop - root.clientHeight / 2 + line.clientHeight / 2,
        behavior: reduced ? 'auto' : 'smooth',
      })
    }
  }, [active])

  return (
    <div className={classes.root} ref={rootRef}>
      {!lyrics && <CircularProgress color="inherit" size={24} />}
      {lyrics?.lines.length === 0 && (
        <Typography color="textSecondary">
          {translate('player.emptyLyricText')}
        </Typography>
      )}
      {lyrics?.lines.map((line, index) =>
        lyrics.synced ? (
          <button
            key={index}
            type="button"
            ref={index === active ? activeRef : undefined}
            className={clsx(
              classes.line,
              classes.synced,
              index === active && classes.active,
            )}
            onClick={() => {
              engine.onProgressChange(line.start)
              engine.onAudioSeeked(line.start)
            }}
          >
            {line.value || '♪'}
          </button>
        ) : (
          <div key={index} className={classes.line}>
            {line.value}
          </div>
        ),
      )}
    </div>
  )
}

export default LyricsPanel
