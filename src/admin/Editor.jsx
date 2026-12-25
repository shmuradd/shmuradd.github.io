import { useEffect, useMemo, useState } from 'react'
import { BASE, PendingFiles } from '../lib/content'
import { saveContent, uploadAsset } from '../lib/github'
import { checkContent } from './check'
import { Button } from './fields'
import { ExperiencePanel, ProfilePanel, ProjectsPanel, ResearchPanel, UpdatesPanel } from './panels'
import Preview from './Preview'

const TABS = {
  Profile: ProfilePanel,
  Updates: UpdatesPanel,
  Research: ResearchPanel,
  Projects: ProjectsPanel,
  Experience: ExperiencePanel,
}

export default function Editor({ session, loaded, onReload, onSignOut }) {
  const [saved, setSaved] = useState(loaded) // what is on GitHub: { content, sha }
  const [draft, setDraft] = useState(loaded.content)
  const [files, setFiles] = useState({}) // path -> { blob, url, uploaded }
  const [tab, setTab] = useState('Profile')
  const [showPreview, setShowPreview] = useState(false) // small screens show one pane at a time
  const [resets, setResets] = useState(0)
  const [status, setStatus] = useState({ kind: 'idle' })

  const patch = (changes) => setDraft((d) => ({ ...d, ...changes }))
  const addFile = ({ path, blob }) =>
    setFiles((f) => ({ ...f, [path]: { blob, url: URL.createObjectURL(blob), uploaded: false } }))

  const draftText = JSON.stringify(draft)
  const waiting = Object.entries(files).filter(([path, f]) => !f.uploaded && draftText.includes(`"${path}"`))
  const dirty = waiting.length > 0 || draftText !== JSON.stringify(saved.content)
  const busy = status.kind === 'publishing'
  const { errors, notes } = useMemo(() => checkContent(draft), [draft])
  const fileUrls = useMemo(() => Object.fromEntries(Object.entries(files).map(([p, f]) => [p, f.url])), [files])

  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const publish = async (options) => {
    try {
      // Files go first, so the published page never points at something missing.
      for (const [i, [path, file]] of waiting.entries()) {
        setStatus({ kind: 'publishing', text: `Uploading file ${i + 1} of ${waiting.length}…` })
        await uploadAsset(session, path, file.blob)
        setFiles((f) => ({ ...f, [path]: { ...file, uploaded: true } }))
      }
      setStatus({ kind: 'publishing', text: 'Publishing…' })
      const content = { ...draft, updatedAt: new Date().toLocaleDateString('en-CA') }
      const sha = await saveContent(session, content, saved.sha, options)
      setSaved({ content, sha })
      setDraft(content)
      setStatus({ kind: 'published' })
    } catch (error) {
      setStatus(error.status === 409 ? { kind: 'conflict' } : { kind: 'error', text: error.message })
    }
  }

  const discard = () => {
    setDraft(saved.content)
    setFiles((f) => Object.fromEntries(Object.entries(f).filter(([, file]) => file.uploaded)))
    setResets(resets + 1) // remounts the form so every field shows the saved value again
    setStatus({ kind: 'idle' })
  }

  const Panel = TABS[tab]
  return (
    <PendingFiles.Provider value={fileUrls}>
      <div className="flex h-dvh flex-col">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule px-4 py-3">
          <h1 className="font-medium text-ink">Site editor</h1>
          <a className="link min-w-0 truncate text-sm" href={BASE} target="_blank" rel="noreferrer">View site</a>
          <span className="ml-auto text-sm text-muted" role="status">
            {busy ? status.text : dirty ? 'Unpublished changes' : 'No changes'}
          </span>
          <Button className="lg:hidden" onClick={() => setShowPreview(!showPreview)}>{showPreview ? 'Edit' : 'Preview'}</Button>
          <Button disabled={!dirty || busy} onClick={discard}>Discard changes</Button>
          <Button onClick={onSignOut} disabled={busy}>Sign out</Button>
          <Button primary disabled={!dirty || busy || errors.length > 0} onClick={() => publish()}>Publish to GitHub</Button>
        </header>
        <Messages status={status} errors={errors} notes={dirty ? notes : []} dirty={dirty} session={session} onReload={onReload} onOverwrite={() => publish({ overwrite: true })} />
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[480px_minmax(0,1fr)]">
          <div className={`min-h-0 min-w-0 flex-col border-rule lg:flex lg:border-r ${showPreview ? 'hidden' : 'flex'}`}>
            <nav aria-label="Sections" className="flex gap-5 overflow-x-auto border-b border-rule px-4 text-sm">
              {Object.keys(TABS).map((name) => (
                <button key={name} type="button" aria-current={name === tab ? 'page' : undefined} onClick={() => setTab(name)} className="border-b-2 border-transparent py-3 text-muted -outline-offset-2 hover:text-accent aria-[current=page]:border-accent aria-[current=page]:text-ink">
                  {name}
                </button>
              ))}
            </nav>
            <fieldset disabled={busy} className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 pb-16">
              <Panel key={`${tab}-${resets}`} draft={draft} patch={patch} addFile={addFile} />
            </fieldset>
          </div>
          <div className={`min-h-0 lg:block ${showPreview ? 'block' : 'hidden'}`}>
            <Preview content={draft} />
          </div>
        </div>
      </div>
    </PendingFiles.Provider>
  )
}

function Messages({ status, errors, notes, dirty, session, onReload, onOverwrite }) {
  const box = 'border-b border-rule bg-wash px-4 py-2.5 text-sm'
  return (
    <>
      {status.kind === 'published' && !dirty && (
        <p className={box}>
          Published. The site updates once{' '}
          <a className="link" href={`https://github.com/${session.owner}/${session.repo}/actions`} target="_blank" rel="noreferrer">
            the build on GitHub
          </a>{' '}
          finishes, usually within two minutes.
        </p>
      )}
      {status.kind === 'error' && <p role="alert" className={`${box} text-danger`}>{status.text} Your changes are still here.</p>}
      {status.kind === 'conflict' && (
        <div role="alert" className={`${box} flex flex-wrap items-center gap-2`}>
          <span className="text-danger">The content on GitHub changed after you opened this page.</span>
          <Button onClick={onReload}>Load the GitHub version and lose my edits</Button>
          <Button danger onClick={onOverwrite}>Replace it with my version</Button>
        </div>
      )}
      {errors.length > 0 && (
        <div role="alert" className={`${box} text-danger`}>
          Fix before publishing:
          <ul className="ml-5 list-disc">{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
        </div>
      )}
      {notes.length > 0 && <p className={`${box} text-mark`}>{notes.join('. ')}.</p>}
    </>
  )
}
