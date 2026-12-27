// The songs behind something that was dragged: songs, a disc, albums or artists.
export const droppedSongIds = async (
  dataProvider,
  { ids, albumIds, artistIds, discs },
) => {
  if (ids) return ids
  const filter = artistIds
    ? { artists_id: artistIds }
    : discs
      ? { album_id: discs[0].albumId, disc_number: discs[0].discNumber }
      : { album_id: albumIds }
  const { data } = await dataProvider.getList('song', {
    pagination: { page: 1, perPage: -1 },
    sort: { field: 'album', order: 'ASC' },
    filter: { ...filter, missing: false },
  })
  return data
    .filter(
      (song) =>
        !artistIds ||
        // The filter also finds songs where the artist is only a guest
        song.participants?.albumartist?.some(({ id }) =>
          artistIds.includes(id),
        ),
    )
    .map((song) => song.id)
}
