import { Fragment, useState } from 'react'
import { PROJECT_CATEGORIES, isValidUrl, useAssetUrl } from '../lib/content'
import RichText from '../lib/RichText'
import { useCopy } from '../lib/useCopy'
import Media from './Media'

/** Rows for both Research and Projects. */
export default function EntryList({ items, owner, filterable = false }) {
  const [selected, setSelected] = useState('All')
  const used = PROJECT_CATEGORIES.filter((c) => items.some((item) => item.categories.includes(c)))
  const active = used.includes(selected) ? selected : 'All'
  const visible = filterable && active !== 'All' ? items.filter((i) => i.categories.includes(active)) : items

  return (
    <>
      {filterable && used.length > 1 && (
        <div role="group" aria-label="Filter projects" className="mb-8 flex flex-wrap gap-2">
          {['All', ...used].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === active}
              onClick={() => setSelected(c)}
              className="rounded-full border border-rule px-3.5 py-1.5 text-sm hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-paper"
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <ul className="space-y-10">
        {visible.map((item) => (
          <li key={item.id}><Entry item={item} owner={owner} /></li>
        ))}
      </ul>
    </>
  )
}

function Entry({ item, owner }) {
  const resolve = useAssetUrl()
  const links = item.links.filter((l) => l.label && isValidUrl(l.url))
  return (
    <article className={item.media ? 'grid gap-4 sm:grid-cols-[288px_1fr] sm:gap-8' : undefined}>
      {item.media && <Media path={item.media} alt={item.mediaAlt} />}
      <div className="min-w-0">
        <h3 className="text-lg leading-snug font-medium text-ink">
          {links[0] ? (
            <a className="hover:text-accent" href={resolve(links[0].url)} target="_blank" rel="noreferrer">
              {item.title}
            </a>
          ) : (
            item.title
          )}
        </h3>
        {item.authors && <p className="mt-1.5"><Authors names={item.authors} owner={owner} /></p>}
        {(item.venue || item.badge) && (
          <p className="mt-0.5 text-muted">
            {item.venue}
            {item.badge && <span className="font-medium text-mark">{item.venue && ', '}{item.badge}</span>}
          </p>
        )}
        {item.description && <p className="mt-2.5 leading-7"><RichText>{item.description}</RichText></p>}
        {item.tags.length > 0 && <p className="mt-1.5 text-sm text-muted">{item.tags.join(', ')}</p>}
        {(links.length > 0 || item.bibtex) && <EntryLinks links={links} bibtex={item.bibtex} />}
      </div>
    </article>
  )
}

function Authors({ names, owner }) {
  if (!owner || !names.includes(owner)) return names
  return names.split(owner).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <strong className="font-semibold text-ink">{owner}</strong>}
      {part}
    </Fragment>
  ))
}

function EntryLinks({ links, bibtex }) {
  const resolve = useAssetUrl()
  const [open, setOpen] = useState(false)
  const [copied, copy] = useCopy()
  return (
    <>
      <p className="mt-2.5">
        {links.map((l, i) => (
          <Fragment key={l.label}>
            {i > 0 && <Slash />}
            <a className="link" href={resolve(l.url)} target="_blank" rel="noreferrer">{l.label}</a>
          </Fragment>
        ))}
        {bibtex && (
          <>
            {links.length > 0 && <Slash />}
            <button type="button" className="link" aria-expanded={open} onClick={() => setOpen(!open)}>BibTeX</button>
          </>
        )}
      </p>
      {open && bibtex && (
        <div className="mt-3 bg-wash p-4 text-sm">
          <pre className="overflow-x-auto">{bibtex}</pre>
          <button type="button" className="link mt-3" onClick={() => copy(bibtex)}>
            {copied ? 'Copied' : 'Copy BibTeX'}
          </button>
        </div>
      )}
    </>
  )
}

const Slash = () => <span className="px-2 text-muted" aria-hidden="true">/</span>
