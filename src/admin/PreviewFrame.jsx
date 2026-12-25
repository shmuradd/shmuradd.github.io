import { useEffect, useState } from 'react'
import { PendingFiles } from '../lib/content'
import Site from '../site/Site'

/** Runs inside the preview iframe and renders whatever draft the editor sends. */
export default function PreviewFrame() {
  const [data, setData] = useState(null)
  useEffect(() => {
    const receive = (event) => {
      if (event.origin === window.location.origin && event.data?.type === 'draft') setData(event.data)
    }
    window.addEventListener('message', receive)
    window.parent.postMessage({ type: 'preview-ready' }, window.location.origin)
    return () => window.removeEventListener('message', receive)
  }, [])
  if (!data) return null
  return (
    <PendingFiles.Provider value={data.fileUrls}>
      <Site content={data.content} />
    </PendingFiles.Provider>
  )
}
