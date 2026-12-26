import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import config from '../config'

// The same views as in the album list, for lists that have no address of their own per view
export const listViews = (nameField, addedField) => ({
  all: { sort: nameField, order: 'ASC', filter: {} },
  random: { sort: 'random', order: 'ASC', filter: {} },
  ...(config.enableFavourites && {
    starred: { sort: 'starred_at', order: 'DESC', filter: { starred: true } },
  }),
  ...(config.enableStarRating && {
    topRated: { sort: 'rating', order: 'DESC', filter: { has_rating: true } },
  }),
  recentlyAdded: { sort: addedField, order: 'DESC', filter: {} },
  recentlyPlayed: {
    sort: 'play_date',
    order: 'DESC',
    filter: { recently_played: true },
  },
  mostPlayed: {
    sort: 'play_count',
    order: 'DESC',
    filter: { recently_played: true },
  },
})

export const viewLinks = (resource, views) =>
  Object.fromEntries(
    Object.entries(views).map(([type, { sort, order, filter }]) => [
      type,
      `/${resource}?${new URLSearchParams({ sort, order, filter: JSON.stringify(filter) })}`,
    ]),
  )

export const currentView = (views, { sort, order, filter }) =>
  Object.keys(views).find(
    (type) =>
      views[type].sort === sort &&
      views[type].order === order &&
      Object.keys(views[type].filter).every((key) => filter?.[key]),
  )

// What the list shows. The address has the newer values, the store the last ones used.
export const useListParams = (resource, defaultSort) => {
  const address = new URLSearchParams(useLocation().search)
  const stored = useSelector(
    (state) => state.admin.resources[resource]?.list.params,
  )
  const used = address.get('sort') || address.get('filter')
  let filter = used ? {} : stored?.filter
  try {
    filter = JSON.parse(address.get('filter')) || filter
  } catch {
    // An address with a broken filter shows the list without one
  }
  return {
    sort: address.get('sort') || (!used && stored?.sort) || defaultSort,
    order: address.get('order') || (!used && stored?.order) || 'ASC',
    filter: filter || {},
  }
}

// Kept while the app is open: coming back to a list, or a reload of its data, shows the same order
const seeds = {}

export const useRandomSeed = (resource) => {
  const [seed, setSeed] = useState(
    () => (seeds[resource] ??= Math.random().toString()),
  )
  const shuffle = () => {
    seeds[resource] = Math.random().toString()
    setSeed(seeds[resource])
  }
  return [seed, shuffle]
}
