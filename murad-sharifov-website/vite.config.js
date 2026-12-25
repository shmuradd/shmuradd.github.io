import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Actions sets GITHUB_REPOSITORY to "owner/repo". From it we work out:
//   owner/owner.github.io -> https://owner.github.io/       (base "/")
//   owner/anything-else   -> https://owner.github.io/repo/  (base "/repo/")
// SITE_URL overrides this for a custom domain, e.g. https://example.com/
const [owner = '', repo = ''] = (process.env.GITHUB_REPOSITORY ?? '').split('/')
const isUserSite = repo.toLowerCase() === `${owner.toLowerCase()}.github.io`
const siteUrl = process.env.SITE_URL
  ? process.env.SITE_URL.replace(/\/?$/, '/')
  : owner && `https://${owner.toLowerCase()}.github.io/${isUserSite ? '' : `${repo}/`}`
const base = siteUrl ? new URL(siteUrl).pathname : '/'

const escapeHtml = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "connect-src 'self' https://api.github.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

/** Bakes content.json into the page (instant render, link previews) and emits the extra static files. */
function siteContent() {
  const read = () => JSON.parse(readFileSync('public/data/content.json', 'utf8'))
  let isBuild = false
  return {
    name: 'site-content',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    transformIndexHtml() {
      const content = read()
      const { profile, seo } = content
      const title = `${profile.name} | ${profile.tagline}`
      const image = seo.shareImage && siteUrl ? new URL(seo.shareImage, siteUrl).href : ''
      const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
      const og = (property, value) => value && meta({ property: `og:${property}`, content: value })
      const person = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: profile.name,
        description: seo.description,
        ...(siteUrl && { url: siteUrl }),
        sameAs: profile.links.map((l) => l.url).filter((u) => /^https?:/.test(u)),
      }
      const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c')
      return [
        isBuild && meta({ 'http-equiv': 'Content-Security-Policy', content: CSP }),
        { tag: 'title', children: escapeHtml(title), injectTo: 'head' },
        meta({ name: 'description', content: seo.description }),
        siteUrl && { tag: 'link', attrs: { rel: 'canonical', href: siteUrl }, injectTo: 'head' },
        og('type', 'website'),
        og('title', title),
        og('description', seo.description),
        og('url', siteUrl),
        og('image', image),
        meta({ name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' }),
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: json(person), injectTo: 'head' },
        {
          tag: 'script',
          attrs: { type: 'application/json', id: 'content' },
          children: json(content),
          injectTo: 'body-prepend',
        },
        {
          tag: 'noscript',
          children: `<h1>${escapeHtml(profile.name)}</h1><p>${escapeHtml(seo.description)}</p>`,
          injectTo: 'body-prepend',
        },
      ].filter(Boolean)
    },
    // The HTML asset exists only at the end of the bundle, hence order: 'post'.
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const html = String(bundle['index.html'].source)
        const noindex = html.replace('</title>', '</title>\n    <meta name="robots" content="noindex" />')
        const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source })
        emit('admin/index.html', noindex) // /admin loads directly, with a 200
        emit('404.html', noindex) // any other path shows the site's own "not found" page
        if (siteUrl) {
          emit(
            'sitemap.xml',
            `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl}</loc><lastmod>${read().updatedAt}</lastmod></url></urlset>\n`,
          )
          emit('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`)
        }
      },
    },
  }
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), siteContent()],
  define: {
    __REPO_OWNER__: JSON.stringify(owner),
    __REPO_NAME__: JSON.stringify(repo),
  },
})
