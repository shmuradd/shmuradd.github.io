import { useAssetUrl } from '../lib/content'
import Awards from './Awards'
import EntryList from './EntryList'
import Hero from './Hero'
import Nav from './Nav'
import Timeline from './Timeline'
import Updates from './Updates'

export default function Site({ content }) {
  const resolve = useAssetUrl()
  const { profile, updates, research, projects, education, experience, awards = [] } = content
  const cv = profile.links.find((l) => l.label.trim().toLowerCase() === 'cv')?.url
  const hasEducation = education.length + profile.languages.length > 0

  // Empty sections disappear from both the page and the navigation.
  const nav = [
    { label: 'Home', href: '#home' },
    updates.length > 0 && { label: 'Updates', href: '#updates' },
    research.length > 0 && { label: 'Research', href: '#research' },
    projects.length > 0 && { label: 'Projects', href: '#projects' },
    experience.length > 0 && { label: 'Experience', href: '#experience' },
    awards.length > 0 && { label: 'Awards', href: '#awards' },
    hasEducation && { label: 'Education', href: '#education' },
    cv && { label: 'CV', href: resolve(cv), external: true },
  ].filter(Boolean)

  return (
    <div className="mx-auto max-w-[960px] px-5 sm:px-8">
      <Nav items={nav} />
      <main>
        <Hero profile={profile} />
        {updates.length > 0 && (
          <Section id="updates" title="Updates">
            <Updates items={updates} />
          </Section>
        )}
        {research.length > 0 && (
          <Section id="research" title="Research">
            <EntryList items={research} owner={profile.name} />
          </Section>
        )}
        {projects.length > 0 && (
          <Section id="projects" title="Projects">
            <EntryList items={projects} owner={profile.name} filterable />
          </Section>
        )}
        {experience.length > 0 && (
          <Section id="experience" title="Experience">
            <Timeline items={experience} />
          </Section>
        )}
        {awards.length > 0 && (
          <Section id="awards" title="Awards">
            <Awards items={awards} />
          </Section>
        )}
        {hasEducation && (
          <Section id="education" title="Education">
            <Timeline items={education} />
            {profile.languages.length > 0 && (
              <p className="mt-8">
                <span className="font-medium text-ink">Languages:</span> {profile.languages.join(', ')}
              </p>
            )}
          </Section>
        )}
      </main>
      <footer className="border-t border-rule py-8 text-sm text-muted">
        {profile.name}. Last updated{' '}
        {new Date(`${content.updatedAt}T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}.
      </footer>
    </div>
  )
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="border-t border-rule py-10 sm:py-12">
      <h2 className="mb-6 text-2xl font-medium tracking-tight text-ink">{title}</h2>
      {children}
    </section>
  )
}
