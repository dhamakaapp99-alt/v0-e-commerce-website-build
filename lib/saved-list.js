// A small list kept in the browser and shared by every component that uses it.
const EMPTY = []

export function createSavedList(key) {
  const listeners = new Set()
  let items = null

  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      return Array.isArray(saved) ? saved : EMPTY
    } catch {
      return EMPTY
    }
  }
  const notify = () => listeners.forEach((listener) => listener())
  const onStorage = (event) => {
    if (event.key === key || event.key === null) {
      items = read()
      notify()
    }
  }

  return {
    get: () => (items ??= read()),
    getServer: () => EMPTY,
    set(next) {
      items = next
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        // Storage can be full or blocked; the list still works until the page closes.
      }
      notify()
    },
    subscribe(listener) {
      if (!listeners.size) window.addEventListener("storage", onStorage)
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        if (!listeners.size) window.removeEventListener("storage", onStorage)
      }
    },
  }
}
