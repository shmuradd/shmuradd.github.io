// Minimal GitHub REST client for the admin panel. Everything runs in the browser;
// the token goes only to api.github.com.

export const BRANCH = 'main'
const CONTENT_PATH = 'public/data/content.json'

export class GitHubError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

async function request(session, path, { method = 'GET', body, accept = 'application/vnd.github+json' } = {}) {
  let response
  try {
    response = await fetch(`https://api.github.com/repos/${session.owner}/${session.repo}${path}`, {
      method,
      cache: 'no-store', // otherwise the browser can hand back an outdated file version
      headers: {
        Accept: accept,
        Authorization: `Bearer ${session.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new GitHubError(0, 'Could not reach GitHub. Check your connection and try again.')
  }
  if (response.ok) return response.json()
  const detail = (await response.json().catch(() => ({}))).message ?? response.statusText
  throw new GitHubError(response.status, explain(response.status, detail, session))
}

function explain(status, detail, { owner, repo }) {
  if (status === 401) return 'GitHub rejected this token. It may be mistyped, expired, or revoked.'
  if (status === 403 && /rate limit/i.test(detail)) return 'GitHub is limiting requests right now. Wait a minute and try again.'
  if (status === 403) return `This token cannot write to ${owner}/${repo}. Give it the "Contents: Read and write" permission.`
  if (status === 404) return `Could not find ${owner}/${repo}, or this token has no access to it.`
  return `GitHub returned an error (${status}): ${detail}`
}

const contentsUrl = (path) => `/contents/${path.split('/').map(encodeURIComponent).join('/')}`

/** Current version id of a file, or undefined if it does not exist. */
async function getSha(session, path) {
  try {
    const accept = 'application/vnd.github.object+json' // also works for files over 1 MB
    return (await request(session, `${contentsUrl(path)}?ref=${BRANCH}`, { accept })).sha
  } catch (error) {
    if (error.status === 404) return undefined
    throw error
  }
}

const putFile = (session, path, { blob, sha, message }) =>
  toBase64(blob).then((content) =>
    request(session, contentsUrl(path), { method: 'PUT', body: { message, content, sha, branch: BRANCH } }),
  )

function toBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1))
    reader.onerror = () => reject(new Error('Could not read the selected file.'))
    reader.readAsDataURL(blob)
  })
}

/** Checks access and loads the content that is on GitHub now. */
export async function loadContent(session) {
  await request(session, '')
  let file
  try {
    file = await request(session, `${contentsUrl(CONTENT_PATH)}?ref=${BRANCH}`)
  } catch (error) {
    if (error.status !== 404) throw error
    throw new GitHubError(404, `${session.owner}/${session.repo} has no ${CONTENT_PATH} on the ${BRANCH} branch.`)
  }
  const bytes = Uint8Array.from(atob(file.content.replace(/\s/g, '')), (c) => c.charCodeAt(0))
  return { content: JSON.parse(new TextDecoder().decode(bytes)), sha: file.sha }
}

/** Uploads one file to public/<path>. "[skip ci]" leaves the rebuild to the content commit that follows. */
export async function uploadAsset(session, path, blob) {
  const put = async () => {
    const repoPath = `public/${path}`
    const sha = await getSha(session, repoPath)
    await putFile(session, repoPath, { blob, sha, message: `Upload ${path} [skip ci]` })
  }
  try {
    await put()
  } catch (error) {
    if (error.status !== 409) throw error
    await put() // the branch moved between two requests
  }
}

/**
 * Commits content.json, which triggers the rebuild. Returns the new version id.
 * Throws status 409 if someone changed the file since `sha`, unless `overwrite` is set.
 */
export async function saveContent(session, content, sha, { overwrite = false } = {}) {
  const blob = new Blob([JSON.stringify(content, null, 2) + '\n'])
  const put = async (version) => {
    const result = await putFile(session, CONTENT_PATH, { blob, sha: version, message: 'Update site content' })
    return result.content.sha
  }
  try {
    return await put(overwrite ? await getSha(session, CONTENT_PATH) : sha)
  } catch (error) {
    if (error.status !== 409) throw error
    const current = await getSha(session, CONTENT_PATH)
    if (current !== sha && !overwrite) throw error
    return put(current)
  }
}
