import React from 'react'
import PropTypes from 'prop-types'
import subsonic from '../subsonic'

// A small cover for rows. The browser loads it only when it is near the screen, so long lists stay
// fast. A song shows the cover of its album, so all songs of an album share one image.
export const CoverThumb = ({ record, size = 40 }) => {
  const source = record.albumId
    ? { id: record.albumId, albumArtist: ' ', updatedAt: record.updatedAt }
    : record
  return (
    <img
      src={subsonic.getCoverArtUrl(source, 96, true)}
      alt=""
      loading="lazy"
      width={size}
      height={size}
      style={{ borderRadius: 4, objectFit: 'cover', flexShrink: 0 }}
    />
  )
}

CoverThumb.propTypes = {
  record: PropTypes.object.isRequired,
  size: PropTypes.number,
}
