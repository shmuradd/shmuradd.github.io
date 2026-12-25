import { isValidUrl } from '../lib/content'

/** Problems that would show up as broken or unfinished on the site. Errors block publishing; notes do not. */
export function checkContent(content) {
  const errors = []
  const notes = []
  const { profile } = content

  const checkLinks = (where, links) =>
    links.forEach((l) => {
      if (l.url && !isValidUrl(l.url)) errors.push(`${where}: the ${l.label || 'unnamed'} link needs a full address, such as https://example.com`)
      if (l.url && !l.label) errors.push(`${where}: a link is missing its name`)
    })
  const checkText = (where, text) => {
    for (const [, url] of text.matchAll(/\[[^\]]+\]\(([^)]*)\)/g)) {
      if (!isValidUrl(url)) errors.push(`${where}: "${url}" is not a full link address`)
    }
    for (const [placeholder] of text.matchAll(/\[[^\]]+\](?!\()/g)) notes.push(`${where} still has ${placeholder}`)
  }

  if (!profile.name.trim()) errors.push('Profile: add your name')
  if (Boolean(profile.emailUser) !== Boolean(profile.emailDomain)) errors.push('Profile: the email address is incomplete')
  checkLinks('Profile', profile.links)
  checkText('Your bio', profile.bio.join('\n'))
  content.updates.forEach((u) => {
    if (!u.text.trim()) errors.push(`Updates: the ${u.date} update has no text`)
    checkText('An update', u.text)
  })
  for (const [name, items] of [['Research', content.research], ['Projects', content.projects]]) {
    items.forEach((item) => {
      if (!item.title.trim()) errors.push(`${name}: an entry has no title`)
      checkLinks(item.title || name, item.links)
      checkText(item.title || name, item.description)
    })
  }
  for (const item of [...content.experience, ...(content.awards ?? []), ...content.education]) {
    if (!item.title.trim()) errors.push('Experience: an entry has no title')
    checkText(item.title || 'Experience', item.detail)
  }
  return { errors, notes }
}
