import { useDataProvider, useNotify, useRefresh } from 'react-admin'
import { useSelector } from 'react-redux'

// Hides a song from everything that plays by itself, or shows it again.
export const useToggleHidden = (record = {}) => {
  const notify = useNotify()
  const dataProvider = useDataProvider()
  const refresh = useRefresh()
  const id = record.mediaFileId || record.id
  // The store has the newer record, as the ones in the queue are never reloaded
  const hidden = useSelector(
    (state) =>
      (state.admin?.resources?.song?.data?.[id] || record).hidden === true,
  )

  const toggleHidden = async () => {
    try {
      await dataProvider.setSongHidden(id, !hidden)
      // Updates the store, where the player notices that a song of its queue is hidden
      await dataProvider.getOne('song', { id })
      notify(hidden ? 'message.songShown' : 'message.songHidden', {
        type: 'info',
        messageArgs: { name: record.title },
      })
      refresh()
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Error hiding song:', e)
      notify('ra.page.error', { type: 'warning' })
    }
  }

  return [hidden, toggleHidden]
}
