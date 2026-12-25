import { useContext, useEffect, useRef, useState } from 'react'
import { BASE, PendingFiles } from '../lib/content'

const WIDTHS = { Desktop: 1100, Phone: 390 }

/** The real site in an iframe, laid out at true desktop or phone width and scaled to fit. */
export default function Preview({ content }) {
  const fileUrls = useContext(PendingFiles)
  const frame = useRef(null)
  const box = useRef(null)
  const [ready, setReady] = useState(false)
  const [device, setDevice] = useState('Desktop')
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const receive = (event) => {
      if (event.source === frame.current?.contentWindow && event.data?.type === 'preview-ready') setReady(true)
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [])

  useEffect(() => {
    if (ready) frame.current.contentWindow.postMessage({ type: 'draft', content, fileUrls }, window.location.origin)
  }, [ready, content, fileUrls])

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const width = WIDTHS[device]
  const scale = Math.min(1, size.width / width)
  return (
    <div className="flex h-full flex-col">
      <div role="group" aria-label="Preview size" className="flex gap-4 border-b border-rule px-4 py-2 text-sm">
        {Object.keys(WIDTHS).map((d) => (
          <button key={d} type="button" aria-pressed={d === device} onClick={() => setDevice(d)} className="py-1 text-muted hover:text-accent aria-pressed:font-medium aria-pressed:text-ink">
            {d}
          </button>
        ))}
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden bg-wash">
        <iframe
          ref={frame}
          name="preview"
          title="Preview of the site"
          src={BASE}
          className="absolute top-0 left-1/2 origin-top bg-paper"
          style={{ width, height: scale ? size.height / scale : 0, transform: `translateX(-50%) scale(${scale})` }}
        />
      </div>
    </div>
  )
}
