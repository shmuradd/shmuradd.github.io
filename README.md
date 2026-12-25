# Personal website

A static academic site for GitHub Pages with a browser admin panel at `/admin`.
There is no server and nothing to pay for: the admin panel commits your edits to
this repository, and GitHub rebuilds the site.

## 1. Create the repository

1. On GitHub, create a **public** repository named exactly `YOUR-USERNAME.github.io`.
   Leave it empty: no README, license, or .gitignore.
2. In this folder, run:

   ```bash
   git init -b main
   git add .
   git commit -m "Initial site"
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-USERNAME.github.io.git
   git push -u origin main
   ```

Any other repository name works too. The site then lives at
`https://YOUR-USERNAME.github.io/REPO-NAME/`, and the paths adjust by themselves.

## 2. Turn on GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab, choose **Deploy to GitHub Pages**, and press **Run workflow**.
   The first run, from your push, will have failed if Pages was still off. That is expected.

When the run turns green, the site is live at `https://YOUR-USERNAME.github.io/`.

## 3. Create the token for the admin panel

1. Go to [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new).
2. Give it a name such as `Website editor` and an expiration date.
3. Under **Repository access**, choose **Only select repositories** and pick this one.
4. Under **Permissions**, open the repository permissions and set **Contents** to **Read and write**.
   GitHub adds read-only **Metadata** itself. Leave everything else off.
5. Generate the token and save it in your password manager. GitHub shows it once.

## 4. Edit the site

1. Open `https://YOUR-USERNAME.github.io/admin` and sign in with the token.
2. Change anything. The preview on the right updates as you type, at desktop or phone width.
3. Press **Publish to GitHub**. The live site follows in a minute or two.

Good to know:

- Links without an address stay hidden, and so do the CV links until you upload a PDF.
- In the bio, updates and descriptions, write `[text](https://example.com)` for a link and `**text**` for bold.
- Large photos are resized before upload. Each file can be up to 25 MB; keep clips under 5 MB so the page loads quickly.
- Replacing the CV keeps the same address, so a browser may show the old one for about ten minutes.
- Removing an image from an entry leaves the file in `public/assets/media/`. Delete it there if you want it gone.
- Everything you publish is public, including the repository's history.

### How the token is handled

The token is never part of the code. It stays in `sessionStorage`, goes only to `api.github.com`,
and is forgotten when you close the tab or sign out. The `/admin` page itself is public,
but it can do nothing without a token. Use it only on your own computer, and revoke the token
in GitHub's settings if you think someone else has seen it.

## Work on the code

Needs Node 22 or newer.

```bash
npm install
npm run dev       # http://localhost:5173 and http://localhost:5173/admin
npm run build     # writes dist/
```

The local admin panel commits to the real repository when you publish. After publishing
from the browser, run `git pull` before you edit files locally.

| Path | What it holds |
| --- | --- |
| `public/data/content.json` | All text and links |
| `public/assets/` | CV, link preview image, and thumbnails in `media/` |
| `src/site/` | The public page |
| `src/admin/` | The admin panel |
| `src/lib/github.js` | The GitHub API calls |
| `vite.config.js` | Site address, search and social tags, `/admin` and 404 pages |

Colors are at the top of `src/index.css`.

## Custom domain

Set the domain under **Settings → Pages**, then add a repository variable named `SITE_URL`
(for example `https://example.com/`) under **Settings → Secrets and variables → Actions → Variables**,
and run the workflow again.

## If something goes wrong

| Message | Fix |
| --- | --- |
| "GitHub rejected this token" | It expired or was copied incompletely. Create a new one. |
| "This token cannot write to…" | Set **Contents** to **Read and write** in the token's settings. |
| "Could not find…" | Check the username and repository name, and that the token includes this repository. |
| "The content on GitHub changed…" | You published from another tab or edited the file on GitHub. Choose which version to keep. |
| Published, but the site looks the same | Check the **Actions** tab for a failed run, then reload the page. |
