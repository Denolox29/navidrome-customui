import {
  useDataProvider,
  useNotify,
  useRedirect,
  useRefresh,
} from 'react-admin'

// Creates a playlist and opens it
export const useCreatePlaylist = () => {
  const dataProvider = useDataProvider()
  const notify = useNotify()
  const redirect = useRedirect()
  const refresh = useRefresh()
  return async (name, rules) => {
    try {
      const { data } = await dataProvider.create('playlist', {
        data: { name, ...(rules && { rules }) },
      })
      redirect(`/playlist/${data.id}/show`)
      refresh()
      return true
    } catch (e) {
      notify('ra.page.error', 'warning')
      return false
    }
  }
}
