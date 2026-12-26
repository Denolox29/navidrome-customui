import { renderHook } from '@testing-library/react-hooks'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { currentView, listViews, useListParams, viewLinks } from './listViews'

let search, params
vi.mock('react-router-dom', () => ({ useLocation: () => ({ search }) }))
vi.mock('react-redux', () => ({
  useSelector: (select) =>
    select({ admin: { resources: { song: { list: { params } } } } }),
}))

describe('listViews', () => {
  const views = listViews('title', 'recently_added')
  const shown = () => {
    const { result } = renderHook(() => useListParams('song', 'title'))
    return currentView(views, result.current)
  }
  beforeEach(() => {
    search = ''
    params = {}
  })

  it('recognises each view by its own link', () => {
    Object.entries(viewLinks('song', views)).forEach(([type, link]) => {
      search = link.replace('/song', '')
      expect(shown()).toBe(type)
    })
  })

  it('starts with all, and uses the stored values without an address', () => {
    expect(shown()).toBe('all')
    params = {
      sort: 'play_count',
      order: 'DESC',
      filter: { recently_played: true },
    }
    expect(shown()).toBe('mostPlayed')
  })

  it('marks no view for another order, and survives a broken filter', () => {
    search = '?sort=year&order=DESC'
    expect(shown()).toBeUndefined()
    search = '?sort=title&order=ASC&filter={broken'
    expect(shown()).toBe('all')
  })
})
