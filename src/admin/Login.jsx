import { useState } from 'react'
import { BASE } from '../lib/content'
import { Button, Field, inputClass } from './fields'

export default function Login({ initial, loading, error, onSubmit }) {
  const [owner, setOwner] = useState(initial?.owner ?? __REPO_OWNER__)
  const [repo, setRepo] = useState(initial?.repo ?? __REPO_NAME__)
  const [token, setToken] = useState('')

  const submit = (event) => {
    event.preventDefault()
    onSubmit({ owner: owner.trim(), repo: repo.trim(), token: token.trim() })
  }

  return (
    <main className="mx-auto max-w-md px-5 py-16 sm:py-24">
      <h1 className="text-3xl font-medium tracking-tight text-ink">Sign in to edit the site</h1>
      <p className="mt-3 leading-7">
        Use a fine-grained GitHub token with read and write access to this repository's contents. It stays in this
        browser tab and is forgotten when you close it.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label="GitHub username">
          <input className={inputClass} value={owner} onChange={(e) => setOwner(e.target.value)} required autoCapitalize="none" spellCheck={false} />
        </Field>
        <Field label="Repository" hint="For example, username.github.io">
          <input className={inputClass} value={repo} onChange={(e) => setRepo(e.target.value)} required autoCapitalize="none" spellCheck={false} />
        </Field>
        <Field label="Access token">
          <input className={inputClass} type="password" value={token} onChange={(e) => setToken(e.target.value)} required autoComplete="off" />
        </Field>
        {error && <p role="alert" className="text-danger">{error}</p>}
        <Button type="submit" primary disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</Button>
      </form>
      <p className="mt-10 space-x-6 text-sm">
        <a className="link" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">
          Create a token on GitHub
        </a>
        <a className="link" href={BASE}>Back to the site</a>
      </p>
    </main>
  )
}
