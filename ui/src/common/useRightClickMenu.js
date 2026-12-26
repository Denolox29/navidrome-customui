import { useEffect, useRef, useState } from 'react'

// Props for a Menu that opens at the pointer
export const menuAt = (e) => ({
  open: true,
  anchorReference: 'anchorPosition',
  anchorPosition: { top: e.clientY, left: e.clientX },
})

// Opens a menu at the pointer when the row or tile around `ref` is right-clicked (or long-pressed on
// Android). The area is the closest table row, list item or element with data-context-area.
export const useRightClickMenu = (enabled, onOpen) => {
  const ref = useRef(null)
  const onOpenRef = useRef(onOpen)
  onOpenRef.current = onOpen
  const [menuProps, setMenuProps] = useState(null)

  useEffect(() => {
    const area = ref.current?.closest('[data-context-area], tr, li')
    if (!enabled || !area) return undefined
    const handler = (e) => {
      e.preventDefault()
      e.stopPropagation()
      setMenuProps(menuAt(e))
      onOpenRef.current?.()
    }
    area.addEventListener('contextmenu', handler)
    return () => area.removeEventListener('contextmenu', handler)
  }, [enabled])

  return {
    ref,
    close: () => setMenuProps(null),
    menuProps,
  }
}
