import { useState } from 'react'
import { Button } from './fields'

/** Add, edit, reorder and delete entries. `children(item, change)` renders the form for one entry. */
export default function ListEditor({ title, noun, items, create, summary, onChange, children }) {
  const [openId, setOpenId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const add = () => {
    const item = { ...create, id: crypto.randomUUID().slice(0, 8) }
    onChange([item, ...items])
    setOpenId(item.id)
  }
  const move = (index, step) => {
    const next = [...items]
    next.splice(index + step, 0, ...next.splice(index, 1))
    onChange(next)
  }
  const change = (id) => (patch) => onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-medium text-ink">{title}</h2>
        <Button onClick={add}>Add {noun}</Button>
      </div>
      {items.length === 0 && <p className="mt-3 text-sm text-muted">Nothing here yet, so this section is hidden on the site.</p>}
      <ul className="mt-3 divide-y divide-rule border-y border-rule">
        {items.map((item, index) => {
          const open = item.id === openId
          const name = summary(item) || `New ${noun}`
          return (
            <li key={item.id} className="py-2">
              <div className="flex items-center gap-1">
                <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : item.id)} className="min-w-0 flex-1 truncate py-1.5 text-left text-ink hover:text-accent">
                  {name}
                </button>
                <IconButton label={`Move ${name} up`} disabled={index === 0} onClick={() => move(index, -1)} path="M4 10l4-4 4 4" />
                <IconButton label={`Move ${name} down`} disabled={index === items.length - 1} onClick={() => move(index, 1)} path="M4 6l4 4 4-4" />
              </div>
              {open && (
                <div className="space-y-4 pt-2 pb-4">
                  {children(item, change(item.id))}
                  {deletingId === item.id ? (
                    <div className="flex items-center gap-2 text-sm">
                      <span>Delete this {noun}?</span>
                      <Button danger onClick={() => onChange(items.filter((i) => i.id !== item.id))}>Delete</Button>
                      <Button onClick={() => setDeletingId(null)}>Keep</Button>
                    </div>
                  ) : (
                    <Button danger onClick={() => setDeletingId(item.id)}>Delete {noun}</Button>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function IconButton({ label, path, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className="grid size-9 place-items-center text-muted hover:text-accent disabled:opacity-30" {...props}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
