# CLAUDE.md — new-portfolio

Live portfolio of Dwij Vyas (repo `Dwijvyas-9926/new-portfolio`). Static HTML, no build step, deployed on Vercel (project `dwijvyasportfolio`, https://dwijvyasportfolio.vercel.app) from `main`.
Every push to `main` goes live in about a minute. Any other branch gets a preview URL.

## Files
- `index.html` (home), `work.html`, `about.html`, `project.html?p=<id>` (case study), `resume.html`, `404.html`.
  Each page is plain HTML with a short page script; all read `content.json` at load through `assets/site.js`.
- `assets/site.js` — shared: content loading (cloud row → `content.json`; the admin draft shows only in a tab opened from the editor with `?draft=1`, and the note there leads back to the live site), header + contact block, project rows/cards, preloader, cursor, sound, shortcuts, lightbox, helpers (`Site.esc`, `Site.safeHref`, `Site.row`, `Site.card`, `Site.pick` for the home page's selected work…).
- `assets/site.css` — the whole design system. Palette: off-white `#F3F2EF`, ink `#111214`, one accent `#F05627`. Type: Barlow Condensed (display), Barlow (text), Archivo (name/wordmark), Bench Mono — a subset of Liberation Mono, renamed as the OFL requires (data labels only).
- `assets/craft.js` — the hero drawing of AVION, in layers (`assets/avion-frame*.webp`, `avion-prop-*.webp`, `avion-shell.webp`; `avion-colour.webp` is what the cursor reveals). `assets/scope.js` — the modulator (oscilloscope + Listen). `assets/drone.js` + `assets/system.js` — the annotated AVION airframe section (`assets/avion.glb`, from the team's CAD; callouts point at its named `at_*` markers; three.js in `vendor/three`). `assets/blob.js` and `assets/aeronex.glb` are from the earlier hero and are not loaded.
- `assets/img/<project>-<n>.webp` — project images (max 1280 px wide), each with a 720 px copy of the same name in `assets/img/thumb/` (used by `Site.tImg` / `Site.thumb` for lists, strip and previews; falls back to the original if missing). `assets/video/*.mp4` — background clips (Mixkit free licence).
- `admin.html` — browser-only content editor at `/admin`. Publishes by committing `content.json` to this repo via the GitHub API.
- `content.json` — **single source of truth for all content.** Keys: `profile`, `contact`, `education`, `milestones`, `projects`, `domains`. Project images are `{ src, caption }` where `src` is a path under `assets/img/` (the editor may add new ones as data URIs; both work). A project may carry `chapters: [{ title, text, image }]` (image = 1-based index into its `images`) for a chaptered case study. Optional `status` (how far the project has got, shown under selected work; an open square marks one that is not finished). Optional `year` (shown when no milestone names the project) and `video: { src, poster, caption }` (a film on the case study; files in `assets/video/`).
  A milestone may carry `details: [{ label, value, link }]`, `report: { src, title, note, size, cover }` (a PDF in `assets/docs/`) and `images: [{ src, caption, alt, w, h }]`; the About page shows them under the entry, photos in uncropped rows. `/admin` keeps these fields but has no controls for them. The UrFU and Modsonic reports are web copies: roll and enrolment numbers removed, and teammates' names softened in the UrFU certificate photo. Never commit the originals.
- `vercel.json` — clean URLs, security headers, `no-cache` on `content.json`, `noindex` on `/admin.html`. Keep these.
  Scripts and styles in `assets/` are revalidated on every load (`max-age=0`), so a fix reaches everyone at once. The `?v=2` on them in the pages cleared copies cached under the older rule; there is no need to raise it.
- `Dwij_Vyas_Resume.pdf` (rebuilt automatically by `.github/workflows/resume.yml`; locally: `python3 tools/build_resume.py`), `og-image.jpg`, `favicon.ico` + `assets/favicon-*.png`, `robots.txt`, `sitemap.xml`.
- `README.md` (for people, with `docs/home.jpg`), `CREDITS.md` (third-party licences), `LICENSE` (copyright notice: all rights reserved, not open source), `tools/` (résumé builder and its fonts), `.vercelignore` (keeps these out of the deployment).

## Message form
- The contact block on every page holds a message form (`.note`, in `contactBlock()` and the "message form" part of `site.js`). It posts to `api/message.js`, a Vercel function on the same site, which emails the message through Resend to the `mailto:` address in `content.json`.
- The function needs `RESEND_API_KEY` in the Vercel project's environment variables (never in the repo). Resend's shared sender only delivers to the address that owns the Resend account, so if the address changes in `/admin`, the Resend account must change too, or a verified domain is needed. Opening `/api/message` shows `{"ok":true}` once the key is set.
- FormSubmit (timed out on most requests) and Web3Forms (blocks some free sub-domains) were tried or ruled out in Dec 2026.
- It shows "Message sent." only when the service confirms it. On any failure the text stays and a link opens it in the visitor's own email app. Keep both.

## Performance rules
- Every page starts `window.__content = fetch('./content.json')` in its `<head>`; `assets/site.js` waits for it and for DOMContentLoaded before rendering. Keep both.
- No `backdrop-filter` and no always-running CSS animation on full-screen layers. Cursor-driven loops (`craft.js`, the cursor dot, the hero parallax) stop as soon as they settle; keep it that way.
- Below-the-fold images use `loading="lazy"`; `warm()` in `site.js` preloads them after the first interaction. The airframe scene's files are fetched once the home page has settled, and it starts after the first scroll, move or key press.

## How to make changes
- **Content** (projects, text, education, milestones, links, chapters): edit `content.json` only. Never hard-code content into the pages.
  - Edit it with a script (Python `json` load → modify → dump with `ensure_ascii=False`, 2-space indent). Match the existing schema exactly.
  - New images: resize to max 1280 px wide, save as WebP under `assets/img/`, add a 720 px copy under `assets/img/thumb/`, reference the original by path.
- **Résumé PDF**: built from `content.json` by `tools/build_resume.py`. The GitHub Action `.github/workflows/resume.yml` rebuilds and commits it on every push to `main` that changes `content.json` (so every Publish from `/admin`). Don't edit the PDF by hand. The online résumé at `/resume` builds itself from `content.json`.
- **Design / behaviour**: edit `assets/site.css`, `assets/site.js` or the page. Every value that reaches markup goes through `Site.esc`; every href from content through `Site.safeHref`.

## Rules
- Change only what was asked.
- Content-only changes may go straight to `main`. Any change to pages, `assets/`, or `vercel.json` goes on a branch so Vercel builds a preview; merge only after Dwij approves.
- Before pushing: `python3 -m json.tool content.json > /dev/null` must pass; serve locally (`python3 -m http.server`) and open every page; the console must be clean.
- Never touch the admin passphrase gate, the `PORTFOLIO_GITHUB` / `PORTFOLIO_CLOUD` config blocks, or the publish logic unless explicitly asked.
- Never commit tokens, keys, or passwords.
- `admin.html` also commits `content.json`: pull before editing so you don't overwrite changes published from the admin panel.

## Design direction
An engineering annual: editorial, precise, one accent. Motion is directed and few-property (position, opacity, clip masks), with reduced-motion still frames everywhere. No eyebrow labels on every section, no middle-dot meta strings in UI copy, numbering only where content is a sequence. Mono is for data (years, indices, readouts), not for decoration. No neon, no generic hero + three cards + footer, nothing that reads as AI-generated or childish.
