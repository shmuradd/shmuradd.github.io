import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BASE, readBakedContent } from './lib/content'
import Site from './site/Site'
import NotFound from './site/NotFound'

const Admin = lazy(() => import('./admin/Admin'))
const PreviewFrame = lazy(() => import('./admin/PreviewFrame'))

function App() {
  const path = window.location.pathname.slice(BASE.length).replace(/\/$/, '')
  // The admin panel loads the site in an iframe named "preview" and sends it the unsaved draft.
  if (window.name === 'preview' && window.parent !== window) return <PreviewFrame />
  if (path === 'admin') return <Admin />
  if (path === '' || path === 'index.html') return <Site content={readBakedContent()} />
  return <NotFound />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={null}>
      <App />
    </Suspense>
  </StrictMode>,
)
