// The enabled options as [key, option, divider], with a divider where the next entry has another group.
export const visibleOptions = (options) => {
  const visible = Object.entries(options).filter(([, o]) => o.enabled)
  return visible.map(([key, option], i) => [
    key,
    option,
    i < visible.length - 1 && visible[i + 1][1].group !== option.group,
  ])
}

// "Go to album" makes no sense on the page of that album.
export const isCurrentPage = (path) =>
  window.location.hash.split('?')[0] === `#${path}`
