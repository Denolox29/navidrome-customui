import React from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { ArtistLinkField, QualityInfo } from '../common'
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
        // Not song.id: for a song from a playlist that is its place in the list
        item: { ids: [audioInfo.trackId] },
        canDrag: !audioInfo.isRadio,
      }),
      [audioInfo.trackId, audioInfo.isRadio],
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

    const hasArtistLink = song.artistId || song.participants?.artist?.length > 0

    return (
      <div className={classes.audioTitle} ref={dragSongRef}>
        <Link
          to={linkTo}
          className={clsx(classes.songTitle, 'songTitle')}
          onClick={onClick}
        >
          {title}
        </Link>
        {/* Capture, as the artist links stop their clicks */}
        <div
          className={classes.songInfo}
          onClickCapture={(e) => e.target.closest('a') && onClick?.()}
        >
          <span className={'songArtist'}>
            {hasArtistLink ? (
              <ArtistLinkField record={song} source="artist" />
            ) : (
              song.artist
            )}
          </span>
          {song.album && (
            <>
              {' · '}
              {song.albumId ? (
                <Link
                  to={`/album/${song.albumId}/show`}
                  className={'songAlbum'}
                >
                  {song.album}
                </Link>
              ) : (
                <span className={'songAlbum'}>{song.album}</span>
              )}
            </>
          )}
          {song.year ? ` · ${song.year}` : ''}
        </div>
        {showQuality && (
          <QualityInfo record={qi} {...gainInfo} {...transcodeProps} />
        )}
      </div>
    )
  },
)

AudioTitle.displayName = 'AudioTitle'

export default AudioTitle
