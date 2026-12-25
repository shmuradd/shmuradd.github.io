import { useEffect, useState } from 'react'

/** Returns [copied, copy]. `copied` stays true for two seconds after a successful copy. */
export function useCopy() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  const copy = (text) => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})
  return [copied, copy]
}
