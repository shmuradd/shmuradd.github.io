import { useEffect, useRef } from 'react'
import { useAssetUrl } from '../lib/content'

const FRAME = 'aspect-video w-full bg-wash object-cover'

/** 16:9 thumbnail: an image or GIF, or a muted looping clip for .mp4 and .webm. */
export default function Media({ path, alt }) {
  const resolve = useAssetUrl()
  if (!path) return <div className={FRAME} aria-hidden="true" />
  if (/\.(mp4|webm)$/i.test(path)) return <Clip key={path} src={resolve(path)} label={alt} />
  return <img className={FRAME} src={resolve(path)} alt={alt} loading="lazy" />
}

/** Plays only while on screen. Visitors who prefer reduced motion get controls instead. */
function Clip({ src, label }) {
  const ref = useRef(null)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    const video = ref.current
    if (still) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {})
      else video.pause()
    })
    observer.observe(video)
    return () => observer.disconnect()
  }, [still])
  return (
    <video ref={ref} className={FRAME} src={src} aria-label={label} controls={still} preload="metadata" muted loop playsInline />
  )
}
