import { Fragment } from 'react'
import { isValidUrl, useAssetUrl } from '../lib/content'
import RichText from '../lib/RichText'
import { useCopy } from '../lib/useCopy'

export default function Hero({ profile }) {
  const resolve = useAssetUrl()
  const links = profile.links.filter((l) => l.label && isValidUrl(l.url))
  const initials = profile.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('')

  return (
    <section id="home" className="grid gap-8 py-10 sm:grid-cols-[280px_1fr] sm:gap-12 sm:py-14">
      {profile.photo ? (
        <img
          src={resolve(profile.photo)}
          alt={profile.photoAlt}
          className="aspect-[4/5] w-52 bg-wash object-cover sm:w-full"
        />
      ) : (
        <div
          aria-hidden="true"
          className="grid aspect-[4/5] w-52 place-items-center bg-wash text-6xl font-light tracking-tight text-accent sm:w-full"
        >
          {initials}
        </div>
      )}
      <div className="min-w-0">
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{profile.name}</h1>
        {profile.tagline && <p className="mt-3 text-lg text-muted">{profile.tagline}</p>}
        <Email user={profile.emailUser} domain={profile.emailDomain} />
        <div className="mt-6 max-w-[65ch] space-y-4 leading-7">
          {profile.bio.filter(Boolean).map((paragraph, i) => (
            <p key={i}><RichText>{paragraph}</RichText></p>
          ))}
        </div>
        {links.length > 0 && (
          <p className="mt-6">
            {links.map((l, i) => (
              <Fragment key={l.label}>
                {i > 0 && <span className="px-2 text-muted" aria-hidden="true">/</span>}
                <a className="link" href={resolve(l.url)} target="_blank" rel="noreferrer">{l.label}</a>
              </Fragment>
            ))}
          </p>
        )}
      </div>
    </section>
  )
}

/** The full address never appears in the page source; it is joined only when copied. */
function Email({ user, domain }) {
  const [copied, copy] = useCopy()
  if (!user || !domain) return null
  return (
    <button
      type="button"
      onClick={() => copy([user, domain].join('@'))}
      title="Copy email address"
      className="mt-2 text-left text-body hover:text-accent"
    >
      {user} [at] {domain.split('.').join(' [dot] ')}
      <span className="ml-3 text-sm text-accent" aria-live="polite">{copied ? 'Copied' : ''}</span>
    </button>
  )
}
