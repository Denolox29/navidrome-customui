import React from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { QualityInfo } from '../common'
import { decisionService } from '../transcode'
import useStyle from './styles'
import { useDrag } from 'react-dnd'
import { DraggableTypes } from '../consts'

const AudioTitle = React.memo(
  ({ audioInfo, gainInfo, showQuality, onClick }) => {
    const classes = useStyle()

    const song = audioInfo.song
    const [, dragSongRef] = useDrag(
      () => ({
        type: DraggableTypes.SONG,
        item: { ids: [song?.id] },
        options: { dropEffect: 'copy' },
      }),
      [song],
    )

    if (!song) {
      return ''
    }

    const qi = {
      suffix: song.suffix,
      bitRate: song.bitRate,
      sampleRate: song.sampleRate,
      bitDepth: song.bitDepth,
      rgAlbumGain: song.rgAlbumGain,
      rgAlbumPeak: song.rgAlbumPeak,
      rgTrackGain: song.rgTrackGain,
      rgTrackPeak: song.rgTrackPeak,
    }

    const decision = decisionService.getCachedDecision(audioInfo.trackId)
    const transcodeProps = decision
      ? {
          transcodeStream: decision.transcodeStream || null,
          isDirectPlay: decision.canDirectPlay,
        }
      : {}

    const subtitle = song.tags?.['subtitle']
    const title = song.title + (subtitle ? ` (${subtitle})` : '')

    const linkTo = audioInfo.isRadio
      ? `/radio/${audioInfo.trackId}/show`
      : song.playlistId
        ? `/playlist/${song.playlistId}/show`
        : `/album/${song.albumId}/show`

    return (
      <Link
        to={linkTo}
        className={classes.audioTitle}
        ref={dragSongRef}
        onClick={onClick}
      >
        <span className={clsx(classes.songTitle, 'songTitle')}>{title}</span>
        <span className={classes.songInfo}>
          <span className={'songArtist'}>{song.artist}</span>
          {song.album && (
            <>
              {' · '}
              <span className={'songAlbum'}>{song.album}</span>
            </>
          )}
          {song.year ? ` · ${song.year}` : ''}
        </span>
        {showQuality && (
          <QualityInfo record={qi} {...gainInfo} {...transcodeProps} />
        )}
      </Link>
    )
  },
)

AudioTitle.displayName = 'AudioTitle'

export default AudioTitle
