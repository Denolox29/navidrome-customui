import React, { forwardRef } from 'react'
import PropTypes from 'prop-types'
import { useSelector } from 'react-redux'
import { useTranslate } from 'react-admin'
import { MenuItem } from '@material-ui/core'
import { RatingField } from './RatingField'
import { useRating } from './useRating'

// Rates a song from its menu, which stays open to show the new stars.
export const RatingMenuEntry = forwardRef(({ record, ...rest }, ref) => {
  const translate = useTranslate()
  const id = record.mediaFileId || record.id
  // The store has the newer record, as the ones in the queue are never reloaded
  const stored = useSelector(
    (state) => state.admin?.resources?.song?.data?.[id],
  )
  const newest = stored?.ratedAt > (record.ratedAt || '') ? stored : record
  const rating = newest.rating || 0
  const [rate] = useRating('song', record)

  const handleKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step || e.target !== e.currentTarget) return
    e.preventDefault()
    const next = Math.min(5, Math.max(0, rating + step))
    if (next !== rating) rate(next, id)
  }

  return (
    <MenuItem
      ref={ref}
      {...rest}
      disableRipple
      aria-label={`${translate('resources.song.fields.rating')}: ${rating}`}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={handleKeyDown}
    >
      <RatingField
        record={{ ...record, rating, ratedAt: newest.ratedAt }}
        resource="song"
        name={`menu-${id}`}
        size="medium"
      />
    </MenuItem>
  )
})

RatingMenuEntry.displayName = 'RatingMenuEntry'

RatingMenuEntry.propTypes = { record: PropTypes.object.isRequired }
