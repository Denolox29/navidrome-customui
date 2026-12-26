import React from 'react'
import { createPortal } from 'react-dom'
import ReactJkMusicPlayer from 'navidrome-music-player'
import PlayerView from './PlayerView'

const KEY = '__PLAYER_KEY__'

// Keeps the playback logic of the library and replaces its whole user interface.
class PlayerEngine extends ReactJkMusicPlayer {
  setAudioRef = (node) => {
    this.audio = node
  }

  changePlayMode = (playMode) => {
    this.setState({ playMode })
    this.props.onPlayModeChange?.(playMode)
  }

  // The library does not report a change to full volume, so it would be lost on a reload
  changeVolume = (volume) => {
    this.setAudioVolume(volume)
    this.props.onAudioVolumeChange?.(this.getListeningVolume(volume))
  }

  unmute = () => {
    this.changeVolume(
      this.getVolumeBarValue(this.state.currentAudioVolume || 0.1),
    )
  }

  // Outside of the React event: when it batches the updates, the library restores the old order
  moveTrack = (oldIndex, newIndex) => {
    setTimeout(() => this.onAudioListsSortEnd({ oldIndex, newIndex }))
  }

  // The library restarts the queue at its first track when the current track is removed.
  // Switch to the next track first, componentDidUpdate then removes the old one.
  removeTrack = (id) => {
    const { audioLists, playId } = this.state
    if (audioLists.length === 1) {
      this.onDestroyPlayer()
      return
    }
    if (id === playId) {
      const index = this.getCurrentPlayIndex()
      this.removeAfterSwitch = id
      this.audioListsPlay(audioLists[(index + 1) % audioLists.length][KEY])
      return
    }
    const remaining = audioLists.filter((track) => track[KEY] !== id)
    // Notify after the state is committed, or the library merges the old list back in
    this.setState({ audioLists: remaining }, () =>
      this.props.onAudioListsChange?.(
        this.state.playId,
        remaining,
        this.getBaseAudioInfo(),
      ),
    )
  }

  componentDidUpdate(prevProps, prevState) {
    super.componentDidUpdate(prevProps, prevState)
    const id = this.removeAfterSwitch
    if (id && this.state.playId !== id) {
      this.removeAfterSwitch = null
      if (this.state.audioLists.some((track) => track[KEY] === id)) {
        this.removeTrack(id)
      }
    }
  }

  render() {
    const { visible, gainInfo } = this.props
    const { audioLists, playId, currentVolumeFade } = this.state
    return createPortal(
      <>
        {visible && (
          <PlayerView
            engine={this}
            queue={audioLists}
            playId={playId}
            track={audioLists.find((track) => track[KEY] === playId) || {}}
            playing={this.state.playing && currentVolumeFade !== 'out'}
            loading={this.state.loading}
            currentTime={this.state.currentTime}
            duration={this.audioDuration}
            volume={this.state.soundValue}
            playMode={this.state.playMode}
            gainInfo={gainInfo}
          />
        )}
        <audio
          className="music-player-audio"
          title={this.getAudioTitle()}
          src={this.state.musicSrc}
          ref={this.setAudioRef}
        />
      </>,
      document.body,
    )
  }
}

export default PlayerEngine
