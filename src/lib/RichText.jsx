import { Fragment } from 'react'
import { isValidUrl, useAssetUrl } from './content'

const TOKEN = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/

/** Plain text with two extras: [link text](https://...) and **bold**. */
export default function RichText({ children = '' }) {
  const resolve = useAssetUrl()
  return children.split(TOKEN).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) {
      return isValidUrl(link[2]) ? (
        <a key={i} className="link" href={resolve(link[2])} target="_blank" rel="noreferrer">
          {link[1]}
        </a>
      ) : (
        <Fragment key={i}>{link[1]}</Fragment>
      )
    }
    const bold = part.match(/^\*\*([^*]+)\*\*$/)
    if (bold) return <strong key={i} className="font-semibold text-ink">{bold[1]}</strong>
    return <Fragment key={i}>{part}</Fragment>
  })
}
