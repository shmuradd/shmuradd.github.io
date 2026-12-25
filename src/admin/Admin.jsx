import { useEffect, useState } from 'react'
import { loadContent } from '../lib/github'
import Editor from './Editor'
import Login from './Login'

const KEY = 'admin-session'

const readSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY))
  } catch {
    return null
  }
}

/** The token lives in sessionStorage only: it survives a reload and is gone when the tab closes. */
export default function Admin() {
  const [saved] = useState(readSession)
  const [state, setState] = useState({ session: null, loaded: null, loading: Boolean(saved), error: '' })

  const signIn = async (session) => {
    setState((s) => ({ ...s, loading: true, error: '' }))
    try {
      const loaded = await loadContent(session)
      sessionStorage.setItem(KEY, JSON.stringify(session))
      setState({ session, loaded, loading: false, error: '' })
    } catch (error) {
      setState((s) => ({ ...s, loading: false, error: error.message }))
    }
  }

  const signOut = () => {
    sessionStorage.removeItem(KEY)
    setState({ session: null, loaded: null, loading: false, error: '' })
  }

  useEffect(() => {
    if (saved) signIn(saved)
  }, [saved])

  if (state.loaded) {
    return (
      <Editor
        key={state.loaded.sha}
        session={state.session}
        loaded={state.loaded}
        onReload={() => signIn(state.session)}
        onSignOut={signOut}
      />
    )
  }
  return <Login initial={saved} loading={state.loading} error={state.error} onSubmit={signIn} />
}
