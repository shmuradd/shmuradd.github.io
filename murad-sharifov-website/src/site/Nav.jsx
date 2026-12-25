import { useState } from 'react'

export default function Nav({ items }) {
  return (
    <header className="sticky top-0 z-10 -mx-5 flex items-center border-b border-rule bg-paper px-5 sm:-mx-8 sm:px-8">
      <nav aria-label="Main" className="min-w-0 flex-1 overflow-x-auto">
        <ul className="flex gap-5 text-[15px] sm:gap-8">
          {items.map(({ label, href, external }) => (
            <li key={label}>
              <a
                href={href}
                className="block py-4 text-body -outline-offset-2 hover:text-accent"
                {...(external && { target: '_blank', rel: 'noreferrer' })}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <ThemeToggle />
    </header>
  )
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // Storage can be blocked; the toggle still works for this visit.
    }
    setDark(next)
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Use light theme' : 'Use dark theme'}
      title={dark ? 'Use light theme' : 'Use dark theme'}
      className="ml-3 grid size-10 shrink-0 place-items-center text-muted hover:text-accent"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 2a7 7 0 0 1 0 14Z" fill="currentColor" />
      </svg>
    </button>
  )
}
