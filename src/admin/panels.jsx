// One panel per tab of the editor. Each gets the draft, `patch` to change
// top-level keys of it, and `addFile` to queue an upload.
import { PROJECT_CATEGORIES } from '../lib/content'
import ListEditor from './ListEditor'
import { CheckboxGroup, CommaField, FileField, LinksField, ParsedField, TextField } from './fields'
import { IMAGE_TYPES } from './files'

const FORMAT_HINT = 'Link with [text](https://…), bold with **text**'
const isCv = (link) => link.label.trim().toLowerCase() === 'cv'

export function ProfilePanel({ draft, patch, addFile }) {
  const { profile, seo } = draft
  const set = (changes) => patch({ profile: { ...profile, ...changes } })
  const setSeo = (changes) => patch({ seo: { ...seo, ...changes } })
  const cv = profile.links.find(isCv)?.url ?? ''
  const others = profile.links.filter((l) => !isCv(l))
  const setLinks = (cvUrl, rest) => set({ links: [{ label: 'CV', url: cvUrl }, ...rest] })

  return (
    <div className="space-y-5">
      <FileField
        label="Profile photo"
        hint="Shown at 4:5. Large photos are resized for you."
        types={IMAGE_TYPES}
        name="profile"
        value={profile.photo}
        onPick={(file) => { addFile(file); set({ photo: file.path }) }}
        onClear={() => set({ photo: '' })}
      />
      <FileField
        label="CV"
        hint="PDF. The CV links stay hidden until a file is here."
        types={['pdf']}
        target="assets/cv.pdf"
        value={cv}
        onPick={(file) => { addFile(file); setLinks(file.path, others) }}
        onClear={() => setLinks('', others)}
      />
      <TextField label="Name" value={profile.name} onChange={(name) => set({ name })} />
      <TextField label="Tagline" value={profile.tagline} onChange={(tagline) => set({ tagline })} />
      <ParsedField
        label="Email"
        type="email"
        value={profile}
        format={(p) => (p.emailUser ? `${p.emailUser}@${p.emailDomain}` : '')}
        parse={(text) => text.trim().split('@')}
        onChange={([emailUser = '', emailDomain = '']) => set({ emailUser, emailDomain })}
      />
      <ParsedField
        label="Bio"
        hint={`Leave an empty line between paragraphs. ${FORMAT_HINT}`}
        rows={11}
        value={profile.bio}
        format={(bio) => bio.join('\n\n')}
        parse={(text) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)}
        onChange={(bio) => set({ bio })}
      />
      <LinksField
        label="Links"
        hint="Links without an address stay hidden on the site."
        suggestions={['GitHub', 'LinkedIn', 'Google Scholar', 'YouTube']}
        value={others}
        onChange={(rest) => setLinks(cv, rest)}
      />
      <CommaField label="Languages" value={profile.languages} onChange={(languages) => set({ languages })} />
      <TextField label="Search description" hint="Shown by Google and in link previews. Aim for under 160 characters." rows={3} value={seo.description} onChange={(description) => setSeo({ description })} />
      <FileField
        label="Link preview image"
        hint="1200 × 630 works best on LinkedIn."
        types={['png', 'jpg', 'jpeg']}
        name="share"
        value={seo.shareImage}
        onPick={(file) => { addFile(file); setSeo({ shareImage: file.path }) }}
        onClear={() => setSeo({ shareImage: '' })}
      />
    </div>
  )
}

export function UpdatesPanel({ draft, patch }) {
  return (
    <ListEditor
      title="Updates"
      noun="update"
      items={draft.updates}
      create={{ date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), text: '' }}
      summary={(u) => `${u.date}  ${u.text}`.trim()}
      onChange={(updates) => patch({ updates })}
    >
      {(item, change) => (
        <>
          <TextField label="Date" hint="For example, Sep 2026" value={item.date} onChange={(date) => change({ date })} />
          <TextField label="Text" hint={FORMAT_HINT} rows={4} value={item.text} onChange={(text) => change({ text })} />
        </>
      )}
    </ListEditor>
  )
}

const NEW_ENTRY = {
  title: '', authors: '', venue: '', badge: '', description: '',
  categories: [], tags: [], media: '', mediaAlt: '', links: [], bibtex: '',
}

export const ResearchPanel = (props) => <EntriesPanel {...props} field="research" title="Research" noun="publication" />
export const ProjectsPanel = (props) => <EntriesPanel {...props} field="projects" title="Projects" noun="project" />

function EntriesPanel({ draft, patch, addFile, field, title, noun }) {
  const isResearch = field === 'research'
  return (
    <ListEditor
      title={title}
      noun={noun}
      items={draft[field]}
      create={isResearch ? { ...NEW_ENTRY, authors: draft.profile.name } : NEW_ENTRY}
      summary={(e) => e.title}
      onChange={(items) => patch({ [field]: items })}
    >
      {(item, change) => (
        <>
          <TextField label="Title" value={item.title} onChange={(v) => change({ title: v })} />
          <TextField label="Authors" hint="Your own name is shown in bold." value={item.authors} onChange={(authors) => change({ authors })} />
          <TextField label={isResearch ? 'Venue or status' : 'Where'} value={item.venue} onChange={(venue) => change({ venue })} />
          <TextField label="Award or highlight" hint="Optional, for example Best Paper Award" value={item.badge} onChange={(badge) => change({ badge })} />
          <TextField label="Description" hint={FORMAT_HINT} rows={4} value={item.description} onChange={(description) => change({ description })} />
          {!isResearch && (
            <CheckboxGroup label="Categories" options={PROJECT_CATEGORIES} value={item.categories} onChange={(categories) => change({ categories })} />
          )}
          <CommaField label="Tags" value={item.tags} onChange={(tags) => change({ tags })} />
          <FileField
            label="Thumbnail"
            hint="16:9 image, GIF, MP4 or WebM. Clips play muted in a loop; under 5 MB loads fastest."
            name={item.title}
            value={item.media}
            onPick={(file) => { addFile(file); change({ media: file.path }) }}
            onClear={() => change({ media: '' })}
          />
          <TextField label="Thumbnail description" hint="Read aloud by screen readers" value={item.mediaAlt} onChange={(mediaAlt) => change({ mediaAlt })} />
          <LinksField label="Links" value={item.links} onChange={(links) => change({ links })} />
          <TextField label="BibTeX" rows={4} spellCheck={false} value={item.bibtex} onChange={(bibtex) => change({ bibtex })} />
        </>
      )}
    </ListEditor>
  )
}

const NEW_ROLE = { title: '', org: '', period: '', detail: '' }

export function ExperiencePanel({ draft, patch }) {
  const form = (item, change, titleLabel = 'Role or degree') => (
    <>
      <TextField label={titleLabel} value={item.title} onChange={(title) => change({ title })} />
      <TextField label="Organization" value={item.org} onChange={(org) => change({ org })} />
      <TextField label="Dates" hint="For example, Jun 2025–Aug 2025. Hidden if empty." value={item.period} onChange={(period) => change({ period })} />
      <TextField label="Details" hint={FORMAT_HINT} rows={3} value={item.detail} onChange={(detail) => change({ detail })} />
    </>
  )
  const summary = (item) => [item.title, item.org].filter(Boolean).join(', ')
  return (
    <div className="space-y-10">
      <ListEditor title="Experience" noun="role" items={draft.experience} create={NEW_ROLE} summary={summary} onChange={(experience) => patch({ experience })}>
        {(item, change) => form(item, change)}
      </ListEditor>
      <ListEditor title="Awards" noun="award" items={draft.awards ?? []} create={NEW_ROLE} summary={summary} onChange={(awards) => patch({ awards })}>
        {(item, change) => form(item, change, 'Award')}
      </ListEditor>
      <ListEditor title="Education" noun="degree" items={draft.education} create={NEW_ROLE} summary={summary} onChange={(education) => patch({ education })}>
        {(item, change) => form(item, change)}
      </ListEditor>
    </div>
  )
}
