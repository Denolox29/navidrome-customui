import React, { useCallback, useEffect, useState } from 'react'
import { useTranslate } from 'react-admin'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import {
  Dialog,
  IconButton,
  Paper,
  Slide,
  Slider,
  useMediaQuery,
} from '@material-ui/core'
import { alpha, makeStyles } from '@material-ui/core/styles'
import ExpandMoreIcon from '@material-ui/icons/ExpandMore'
import FullscreenIcon from '@material-ui/icons/Fullscreen'
import PauseIcon from '@material-ui/icons/Pause'
import PlayArrowIcon from '@material-ui/icons/PlayArrow'
import QueueMusicIcon from '@material-ui/icons/QueueMusic'
import RepeatIcon from '@material-ui/icons/Repeat'
import RepeatOneIcon from '@material-ui/icons/RepeatOne'
import ShuffleIcon from '@material-ui/icons/Shuffle'
import SkipNextIcon from '@material-ui/icons/SkipNext'
import SkipPreviousIcon from '@material-ui/icons/SkipPrevious'
import SubjectIcon from '@material-ui/icons/Subject'
import VolumeOffIcon from '@material-ui/icons/VolumeOff'
import VolumeUpIcon from '@material-ui/icons/VolumeUp'
import clsx from 'clsx'
import { menuAt, SongContextMenu } from '../common'
import subsonic from '../subsonic'
import { stopArrowKeys } from '../hotkeys'
import { formatDuration } from '../utils'
import AudioTitle from './AudioTitle'
import { DraggableTypes } from '../consts'
import { Draggable } from '../common/Draggable'
import LyricsPanel from './LyricsPanel'
import PlayerToolbar from './PlayerToolbar'
import QueuePanel from './QueuePanel'
import SeekBar from './SeekBar'

const SIDE_PANEL_WIDTH = 320

const useStyles = makeStyles((theme) => ({
  bar: {
    position: 'fixed',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: theme.zIndex.appBar + 1,
    boxSizing: 'border-box',
    height: 'calc(80px + env(safe-area-inset-bottom))',
    padding: theme.spacing(0, 2),
    paddingBottom: 'env(safe-area-inset-bottom)',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr) minmax(0, 1fr)',
    alignItems: 'center',
    gap: theme.spacing(2),
    fontFamily: theme.typography.fontFamily,
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.primary,
    borderTop: `1px solid ${theme.palette.divider}`,
  },
  mobileBar: {
    height: 'calc(64px + env(safe-area-inset-bottom))',
    padding: theme.spacing(0, 1),
    paddingBottom: 'env(safe-area-inset-bottom)',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    gap: theme.spacing(1),
  },
  mobileProgress: {
    position: 'absolute',
    top: -1,
    left: 0,
    height: 2,
    backgroundColor: theme.palette.primary.main,
  },
  current: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    minWidth: 0,
  },
  text: { minWidth: 0, lineHeight: 1.4 },
  openButton: {
    border: 0,
    padding: 0,
    background: 'none',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    minWidth: 0,
    flexShrink: 0,
  },
  cover: {
    width: 52,
    height: 52,
    flexShrink: 0,
    borderRadius: 6,
    objectFit: 'cover',
    display: 'block',
  },
  mobileCover: { width: 44, height: 44 },
  ellipsis: {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  title: { fontWeight: 600 },
  artist: { fontSize: '0.875em', color: theme.palette.text.secondary },
  center: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  controls: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing(0.5),
  },
  largeControls: { justifyContent: 'space-between' },
  play: {
    backgroundColor: theme.palette.text.primary,
    color: theme.palette.background.paper,
    margin: theme.spacing(0, 0.5),
    '&:hover': { backgroundColor: theme.palette.text.primary, opacity: 0.85 },
  },
  active: { color: theme.palette.primary.main },
  seek: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    fontSize: '0.75rem',
    fontVariantNumeric: 'tabular-nums',
    color: theme.palette.text.secondary,
  },
  slider: { padding: '8px 0', color: theme.palette.text.primary },
  right: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: 0,
  },
  volume: { width: 90, marginRight: theme.spacing(1.5) },
  sidePanel: {
    position: 'fixed',
    top: 48,
    right: 0,
    bottom: 'calc(80px + env(safe-area-inset-bottom))',
    width: SIDE_PANEL_WIDTH,
    zIndex: theme.zIndex.appBar + 1,
    fontFamily: theme.typography.fontFamily,
    borderLeft: `1px solid ${theme.palette.divider}`,
  },
  backdrop: {
    position: 'absolute',
    inset: -60,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    filter: 'blur(50px)',
  },
  fullscreen: {
    position: 'relative',
    fontFamily: theme.typography.fontFamily,
    height: '100%',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    padding: theme.spacing(1, 2, 2),
    paddingBottom: 'calc(16px + env(safe-area-inset-bottom))',
    color: theme.palette.text.primary,
    backgroundColor: alpha(theme.palette.background.default, 0.82),
  },
  fullscreenHeader: { display: 'flex', justifyContent: 'space-between' },
  stage: {
    flex: 1,
    minHeight: 0,
    display: 'flex',
    justifyContent: 'center',
    gap: theme.spacing(6),
  },
  nowPlaying: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: theme.spacing(2),
    width: '100%',
    maxWidth: 460,
    minHeight: 0,
  },
  largeCover: {
    flex: '0 1 auto',
    minHeight: 0,
    width: '100%',
    aspectRatio: '1',
    objectFit: 'contain',
  },
  largeTitle: { fontSize: '1.25rem', lineHeight: 1.4 },
  stagePanel: { flex: 1, minWidth: 0, minHeight: 0, maxWidth: 560 },
}))

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />
})

const nextRepeatMode = {
  orderLoop: 'singleLoop',
  singleLoop: 'order',
}

const Controls = ({ engine, playing, playMode, large }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const shuffled = playMode === 'shufflePlay'
  const repeating = playMode === 'orderLoop' || playMode === 'singleLoop'
  const iconSize = large ? 'large' : 'medium'
  return (
    <div className={clsx(classes.controls, large && classes.largeControls)}>
      <IconButton
        size={large ? 'medium' : 'small'}
        color="inherit"
        className={clsx(shuffled && classes.active)}
        aria-pressed={shuffled}
        title={translate('player.playModeText.shufflePlay')}
        onClick={() =>
          engine.changePlayMode(shuffled ? 'order' : 'shufflePlay')
        }
      >
        <ShuffleIcon />
      </IconButton>
      <IconButton
        size="small"
        color="inherit"
        title={translate('player.previousTrackText')}
        onClick={engine.onPlayPrevAudio}
      >
        <SkipPreviousIcon fontSize={iconSize} />
      </IconButton>
      <IconButton
        size={large ? 'medium' : 'small'}
        className={classes.play}
        title={translate(
          playing ? 'player.clickToPauseText' : 'player.clickToPlayText',
        )}
        onClick={() => engine.onTogglePlay()}
      >
        {playing ? (
          <PauseIcon fontSize={iconSize} />
        ) : (
          <PlayArrowIcon fontSize={iconSize} />
        )}
      </IconButton>
      <IconButton
        size="small"
        color="inherit"
        title={translate('player.nextTrackText')}
        onClick={engine.onPlayNextAudio}
      >
        <SkipNextIcon fontSize={iconSize} />
      </IconButton>
      <IconButton
        size={large ? 'medium' : 'small'}
        color="inherit"
        className={clsx(repeating && classes.active)}
        aria-pressed={repeating}
        title={translate(
          `player.playModeText.${playMode === 'singleLoop' ? 'singleLoop' : 'orderLoop'}`,
        )}
        onClick={() =>
          engine.changePlayMode(nextRepeatMode[playMode] || 'orderLoop')
        }
      >
        {playMode === 'singleLoop' ? <RepeatOneIcon /> : <RepeatIcon />}
      </IconButton>
    </div>
  )
}

const Seek = ({ engine, currentTime, duration }) => {
  const classes = useStyles()
  return (
    <div className={classes.seek}>
      <span>{formatDuration(currentTime)}</span>
      <SeekBar
        className={classes.slider}
        engine={engine}
        currentTime={currentTime}
        duration={duration}
      />
      <span>{formatDuration(duration)}</span>
    </div>
  )
}

const PlayerView = ({
  engine,
  queue,
  playId,
  track,
  playing,
  currentTime,
  duration,
  volume,
  playMode,
  gainInfo,
}) => {
  const classes = useStyles()
  const translate = useTranslate()
  const isDesktop = useMediaQuery('(min-width:810px)')
  const [fullscreen, setFullscreen] = useState(false)
  const [panel, setPanel] = useState(null)
  const closeFullscreen = useCallback(() => setFullscreen(false), [])

  // "Go to album" in the menu of the queue leads to a page behind the full screen
  const { pathname } = useLocation()
  useEffect(closeFullscreen, [closeFullscreen, pathname])

  const sidePanel = isDesktop && panel && !fullscreen
  const hasRoom = useMediaQuery('(min-width:1100px)')

  // Make room for the panel, or it covers the buttons of the song lists
  useEffect(() => {
    const root = document.getElementById('root')
    if (!root || !sidePanel || !hasRoom) return undefined
    root.style.paddingRight = `${SIDE_PANEL_WIDTH}px`
    return () => {
      root.style.paddingRight = ''
    }
  }, [sidePanel, hasRoom])

  // A song that gets hidden leaves the queue. One that was hidden before was picked by hand and stays.
  const hiddenKey = useSelector((state) => {
    const songs = state.admin.resources.song?.data
    return queue.find(
      (t) => t.song && !t.song.hidden && songs?.[t.trackId]?.hidden,
    )?.__PLAYER_KEY__
  })
  useEffect(() => {
    if (hiddenKey) engine.removeTrack(hiddenKey)
  }, [engine, hiddenKey])

  const { song = {}, trackId, isRadio, cover } = track

  const [menuProps, setMenuProps] = useState(null)
  const openMenu = (e) => {
    if (isRadio || !track.song) return
    e.preventDefault()
    setMenuProps(menuAt(e))
  }
  const largeCover = isRadio
    ? cover
    : subsonic.getCoverArtUrl(
        { id: trackId, updatedAt: song.updatedAt, album: song.album },
        800,
      )

  const panelButton = (name, label, Icon) => (
    <IconButton
      color="inherit"
      className={clsx(panel === name && classes.active)}
      aria-pressed={panel === name}
      title={translate(label)}
      onClick={() => setPanel(panel === name ? null : name)}
    >
      <Icon />
    </IconButton>
  )
  const panelButtons = (
    <>
      {panelButton('lyrics', 'player.toggleLyricText', SubjectIcon)}
      {panelButton('queue', 'player.playListsText', QueueMusicIcon)}
    </>
  )
  const panelContent =
    panel === 'queue' ? (
      <QueuePanel engine={engine} queue={queue} playId={playId} />
    ) : (
      <LyricsPanel
        engine={engine}
        trackId={trackId}
        isRadio={isRadio}
        currentTime={currentTime}
      />
    )
  const controls = (large) => (
    <Controls
      engine={engine}
      playing={playing}
      playMode={playMode}
      large={large}
    />
  )
  const seek = !isRadio && (
    <Seek engine={engine} currentTime={currentTime} duration={duration} />
  )

  return (
    <>
      <section
        className={clsx(classes.bar, !isDesktop && classes.mobileBar)}
        aria-label={translate('resources.player.name', { smart_count: 1 })}
      >
        {isDesktop ? (
          <>
            <div className={classes.current} onContextMenu={openMenu}>
              <Draggable
                type={DraggableTypes.SONG}
                id={isRadio ? undefined : trackId}
              >
                <button
                  type="button"
                  className={classes.openButton}
                  title={translate('player.openText')}
                  onClick={() => setFullscreen(true)}
                >
                  <img className={classes.cover} src={cover} alt="" />
                </button>
              </Draggable>
              <div className={classes.text}>
                <AudioTitle audioInfo={track} />
              </div>
              <PlayerToolbar id={trackId} isRadio={isRadio} hotkeys />
            </div>
            <div className={classes.center}>
              {controls(false)}
              {seek}
            </div>
            <div className={classes.right}>
              <IconButton
                color="inherit"
                title={translate('player.volumeText')}
                onClick={volume ? engine.onAudioMute : engine.unmute}
              >
                {volume ? <VolumeUpIcon /> : <VolumeOffIcon />}
              </IconButton>
              <Slider
                className={clsx(classes.slider, classes.volume)}
                aria-label={translate('player.volumeText')}
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onKeyDown={stopArrowKeys}
                onChange={(_, value) => engine.changeVolume(value)}
              />
              {panelButtons}
              <IconButton
                color="inherit"
                title={translate('player.openText')}
                onClick={() => setFullscreen(true)}
              >
                <FullscreenIcon />
              </IconButton>
            </div>
          </>
        ) : (
          <>
            {!isRadio && duration > 0 && (
              <div
                className={classes.mobileProgress}
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            )}
            <button
              type="button"
              className={classes.openButton}
              title={translate('player.openText')}
              onClick={() => setFullscreen(true)}
              onContextMenu={openMenu}
            >
              <img
                className={clsx(classes.cover, classes.mobileCover)}
                src={cover}
                alt=""
              />
              <span className={classes.text}>
                <span className={clsx(classes.ellipsis, classes.title)}>
                  {track.name}
                </span>
                <span className={clsx(classes.ellipsis, classes.artist)}>
                  {track.singer}
                </span>
              </span>
            </button>
            <div className={classes.controls}>
              <IconButton
                color="inherit"
                title={translate(
                  playing
                    ? 'player.clickToPauseText'
                    : 'player.clickToPlayText',
                )}
                onClick={() => engine.onTogglePlay()}
              >
                {playing ? <PauseIcon /> : <PlayArrowIcon />}
              </IconButton>
              <IconButton
                color="inherit"
                title={translate('player.nextTrackText')}
                onClick={engine.onPlayNextAudio}
              >
                <SkipNextIcon />
              </IconButton>
            </div>
          </>
        )}
      </section>

      {sidePanel && (
        <Paper square elevation={8} className={classes.sidePanel}>
          {panelContent}
        </Paper>
      )}

      <Dialog
        fullScreen
        open={fullscreen}
        onClose={closeFullscreen}
        TransitionComponent={Transition}
        aria-label={track.name}
        PaperProps={{ style: { overflow: 'hidden' } }}
      >
        <div
          className={classes.backdrop}
          style={{ backgroundImage: `url("${largeCover}")` }}
        />
        <div className={classes.fullscreen}>
          <div className={classes.fullscreenHeader}>
            <IconButton
              color="inherit"
              title={translate('player.toggleMiniModeText')}
              onClick={closeFullscreen}
            >
              <ExpandMoreIcon />
            </IconButton>
            <div>{panelButtons}</div>
          </div>
          <div className={classes.stage}>
            <div className={classes.nowPlaying} onContextMenu={openMenu}>
              {/* On a phone the panel takes the place of the cover */}
              {!isDesktop && panel ? (
                <div className={classes.stagePanel}>{panelContent}</div>
              ) : (
                <img className={classes.largeCover} src={largeCover} alt="" />
              )}
              <div className={classes.largeTitle}>
                <AudioTitle
                  audioInfo={track}
                  gainInfo={gainInfo}
                  showQuality={!isRadio}
                  onClick={closeFullscreen}
                />
              </div>
              <PlayerToolbar id={trackId} isRadio={isRadio} size="large" />
              {seek}
              {controls(true)}
            </div>
            {isDesktop && panel && (
              <div className={classes.stagePanel}>{panelContent}</div>
            )}
          </div>
        </div>
      </Dialog>
      {menuProps && (
        <SongContextMenu
          key={trackId}
          record={song}
          playerMenu={{ menuProps, onClose: () => setMenuProps(null) }}
        />
      )}
    </>
  )
}

export default PlayerView
