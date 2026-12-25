import { useId, useRef, useState } from 'react'
import { isValidUrl, useAssetUrl } from '../lib/content'
import { MEDIA_TYPES, prepareUpload } from './files'

export const inputClass =
  'block w-full rounded border border-rule bg-paper px-3 py-2 text-ink placeholder:text-muted focus:border-accent'

export function Button({ primary, danger, className = '', ...props }) {
  const look = primary
    ? 'bg-accent text-paper hover:opacity-90'
    : `border border-rule hover:border-accent ${danger ? 'text-danger' : 'text-ink'}`
  return <button type="button" className={`rounded px-3.5 py-1.5 text-sm font-medium disabled:opacity-50 ${look} ${className}`} {...props} />
}

export function Field({ label, hint, children }) {
  return (
    <div>
      <label>
        <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
        {children}
      </label>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  )
}

export function TextField({ label, hint, value, onChange, rows, ...props }) {
  const Tag = rows ? 'textarea' : 'input'
  return (
    <Field label={label} hint={hint}>
      <Tag className={inputClass} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </Field>
  )
}

/** Text that is stored as something else (a list, a split email). Keeps exactly what was typed while editing. */
export function ParsedField({ value, format, parse, onChange, ...props }) {
  const [text, setText] = useState(() => format(value))
  return (
    <TextField
      {...props}
      value={text}
      onChange={(next) => {
        setText(next)
        onChange(parse(next))
      }}
    />
  )
}

export const CommaField = (props) => (
  <ParsedField
    hint="Separate with commas"
    {...props}
    format={(list) => list.join(', ')}
    parse={(text) => text.split(',').map((s) => s.trim()).filter(Boolean)}
  />
)

export function CheckboxGroup({ label, options, value, onChange }) {
  const toggle = (option) =>
    onChange(options.filter((o) => (o === option ? !value.includes(o) : value.includes(o))))
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {options.map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-accent" checked={value.includes(option)} onChange={() => toggle(option)} />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Adds https:// to "github.com/name" when the field loses focus. */
const withScheme = (url) => (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(url) ? `https://${url}` : url)

const LINK_LABELS = ['Paper', 'arXiv', 'Code', 'Project Page', 'Video', 'Slides']

export function LinksField({ label, hint, value, onChange, suggestions = LINK_LABELS }) {
  const listId = useId()
  const update = (index, patch) => onChange(value.map((l, i) => (i === index ? { ...l, ...patch } : l)))
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium text-ink">{label}</legend>
      <datalist id={listId}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
      <div className="space-y-2">
        {value.map((link, i) => {
          const invalid = link.url !== '' && !isValidUrl(link.url)
          return (
            <div key={i} className="grid grid-cols-[7.5rem_1fr_auto] gap-2">
              <input aria-label="Link name" className={inputClass} list={listId} placeholder="Name" value={link.label} onChange={(e) => update(i, { label: e.target.value })} />
              <input
                aria-label={`${link.label || 'Link'} address`}
                aria-invalid={invalid}
                className={`${inputClass} aria-invalid:border-danger`}
                placeholder="https://"
                value={link.url}
                onChange={(e) => update(i, { url: e.target.value.trim() })}
                onBlur={() => update(i, { url: withScheme(link.url) })}
              />
              <Button danger aria-label={`Remove ${link.label || 'link'}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</Button>
            </div>
          )
        })}
      </div>
      <Button className="mt-2" onClick={() => onChange([...value, { label: '', url: '' }])}>Add link</Button>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </fieldset>
  )
}

/**
 * Picks a file, prepares it, and hands it to the editor, which holds it until Publish.
 * `target` fixes the file name (cv.pdf); otherwise each upload gets a new name.
 */
export function FileField({ label, hint, value, types = MEDIA_TYPES, target, name, onPick, onClear }) {
  const input = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const resolve = useAssetUrl()

  const pick = async (event) => {
    const file = event.target.files[0]
    event.target.value = '' // so the same file can be picked again
    if (!file) return
    setBusy(true)
    setError('')
    try {
      onPick(await prepareUpload(file, { types, target, name }))
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <Button aria-label={`${value ? 'Replace' : 'Choose'} ${label}`} disabled={busy} onClick={() => input.current.click()}>
          {busy ? 'Preparing…' : value ? 'Replace file' : 'Choose file'}
        </Button>
        {value && <Button danger aria-label={`Remove ${label}`} onClick={onClear}>Remove</Button>}
        {value && (
          <a className="link min-w-0 truncate text-sm" href={resolve(value)} target="_blank" rel="noreferrer">
            {value.split('/').pop()}
          </a>
        )}
      </div>
      <input ref={input} type="file" hidden accept={types.map((t) => `.${t}`).join(',')} data-testid={`file-${label}`} onChange={pick} />
      {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  )
}
