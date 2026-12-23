# CLAUDE.md — new-portfolio

Live portfolio of Dwij Vyas (repo `Dwijvyas-9926/new-portfolio`). Static HTML, no build step, deployed on Vercel (project `dwijvyasportfolio`, https://dwijvyasportfolio.vercel.app) from `main`.
Every push to `main` goes live in about a minute. Any other branch gets a preview URL.

## Files
- `index.html` (home), `work.html`, `about.html`, `project.html?p=<id>` (case study), `resume.html`, `404.html`.
  Each page is plain HTML with a short page script; all read `content.json` at load through `assets/site.js`.
- `assets/site.js` — shared: content loading (admin draft → cloud row → `content.json`), header + contact block, project cards and rows, skill areas, mobile menu, lightbox, helpers (`Site.esc`, `Site.safeHref`, `Site.row`, `Site.card`, `Site.areas`, `Site.wImg`…).
- `assets/site.css` — the whole design system, described in `AUDIT/DESIGN_SYSTEM.md`. Palette: off-white `#F3F2EF`, ink `#111214`, one accent `#F05627`. Type: Barlow Condensed (headings), Barlow (text), Archivo (name and wordmark; `Archivo-name.woff2` holds one weight and width), Bench Mono — a subset of Liberation Mono, renamed as the OFL requires (chart numbers only).
- `assets/airframe.js` — AVION in 3D (`assets/avion.glb`, the team's own CAD model; three.js in `vendor/three`). Draws only when something changes. `assets/avion-iso.webp` is its still image, `assets/avion-plan.webp` the drawing in the hero.
- `assets/flight.js` — replay of one recorded approach from `assets/data/avion-approach.json`. Recorded data only: never add made-up samples.
- `assets/scope.js` — the modulator: AM, FM and PSK with their spectra, and Listen.
- `assets/img/<project>-<n>.webp` — project images (max 1280 px wide), each with a 720 px copy of the same name in `assets/img/thumb/` (used by `Site.tImg` / `Site.wImg` for lists and small screens; falls back to the original if missing). `assets/video/` — the AERONEX film.
- `admin.html` — browser-only content editor at `/admin`. Publishes by committing `content.json` to this repo via the GitHub API.
- `content.json` — **single source of truth for all content.** Keys: `profile`, `contact`, `education`, `milestones`, `projects`, `domains`. Project images are `{ src, caption }` where `src` is a path under `assets/img/` (the editor may add new ones as data URIs; both work). A project may carry `chapters: [{ title, text, image }]` (image = 1-based index into its `images`) for a chaptered case study. Optional `status` ("Built and flown"; words such as not, design, plan or concept give it an open marker), `year` (shown when no milestone names the project) and `video: { src, poster, caption }` (a film on the case study; files in `assets/video/`).
- `vercel.json` — clean URLs, security headers, `no-cache` on `content.json`, `noindex` on `/admin.html`. Keep these.
- `Dwij_Vyas_Resume.pdf` (rebuilt automatically by `.github/workflows/resume.yml`; locally: `python3 tools/build_resume.py`), `og-image.jpg`, `favicon.ico` + `assets/favicon-*.png`, `robots.txt`, `sitemap.xml`.
- `README.md` (for people, with `docs/home.jpg`), `CREDITS.md` (third-party licences), `tools/` (résumé builder and its fonts), `.vercelignore` (keeps these out of the deployment).

## Performance rules
- Every page starts `window.__content = fetch('./content.json')` in its `<head>`; `assets/site.js` waits for it and for DOMContentLoaded before rendering. Keep both.
- No `backdrop-filter`, no blend modes, and no animation that runs without the visitor acting (the hero drawing opening once is the exception; the modulator moves only while Listen is on).
- `[data-wait]` keeps parts that need `content.json` out of the layout until it arrives. Use it for new ones, or the page will jump.
- Below-the-fold images use `loading="lazy"`. The 3D model loads near its section on large screens, and only on request on phones or with data saving on.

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
