import { useLocation } from 'react-router-dom'

export const useSearchText = () => {
  const { pathname, search } = useLocation()
  return pathname === '/search'
    ? new URLSearchParams(search).get('q') || ''
    : ''
}
