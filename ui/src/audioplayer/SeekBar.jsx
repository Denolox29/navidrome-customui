import React, { useState } from 'react'
import { Slider } from '@material-ui/core'
import { useTranslate } from 'react-admin'
import { formatDuration } from '../utils'
import { stopArrowKeys } from '../hotkeys'

const SeekBar = ({ engine, currentTime, duration, className }) => {
  const translate = useTranslate()
  const [dragged, setDragged] = useState(null)

  return (
    <Slider
      className={className}
      aria-label={translate('player.seekText')}
      getAriaValueText={formatDuration}
      min={0}
      max={Math.ceil(duration) || 1}
      value={dragged ?? Math.min(currentTime, Math.ceil(duration) || 1)}
      onKeyDown={stopArrowKeys}
      onChange={(_, value) => setDragged(value)}
      onChangeCommitted={(_, value) => {
        setDragged(null)
        engine.onProgressChange(value)
        engine.onAudioSeeked(value)
      }}
    />
  )
}

export default SeekBar
