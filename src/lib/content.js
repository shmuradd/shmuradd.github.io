import { createContext, useContext } from 'react'

export const BASE = import.meta.env.BASE_URL

/** The content.json that was baked into the page at build time. */
export const readBakedContent = () => JSON.parse(document.getElementById('content').textContent)

export const PROJECT_CATEGORIES = ['Computer Vision', 'Robotics & Control', 'Embedded & Systems']

/** A link is usable if it is a web address, an email link, or a file in this site's assets. */
export const isValidUrl = (url) => /^(https?:\/\/[^\s/]+\.[^\s]+|mailto:\S+@\S+|assets\/\S+)$/.test(url)

/**
 * Maps "assets/..." paths to real URLs. In the admin preview, files that are
 * picked but not yet published resolve to local blob URLs instead.
 */
export const PendingFiles = createContext({})
export function useAssetUrl() {
  const pending = useContext(PendingFiles)
  return (path) => (path.startsWith('assets/') ? (pending[path] ?? BASE + path) : path)
}
