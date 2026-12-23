# Dwij Vyas — Portfolio

**Live:** https://dwijvyasportfolio.vercel.app

[![The landing page: the name set large behind a portrait, with a line drawing of the AVION drone](docs/home.jpg)](https://dwijvyasportfolio.vercel.app)

Portfolio of Dwij Vyas, Electronics & Communication Engineering undergraduate at Birla Vishvakarma Mahavidyalaya. It covers hardware and the software that runs it: rescue drones, a breadboard 4-bit microprocessor, embedded AI, and the AERONEX ground station.

The site is plain HTML, CSS and JavaScript with no build step and no framework. All content comes from one file, `content.json`, and a browser-based editor at `/admin` updates that file through the GitHub API.

---

## Pages

| Route | File | What it is |
|---|---|---|
| `/` | `index.html` | Home: introduction, record, selected work, AVION in 3D, a recorded flight, an AM/FM/PSK modulator you can listen to, skills |
| `/work` | `work.html` | Every project with its status, filterable by discipline |
| `/project?p=<id>` | `project.html` | One case study: overview, specifications, optional chapters, gallery, next project |
| `/about` | `about.html` | Education, timeline, skills |
| `/resume` | `resume.html` | Online résumé built from `content.json`, printable, with the PDF |
| `/admin` | `admin.html` | Content editor (not indexed by search engines) |
| — | `404.html` | Not-found page |

## Repository layout

```
.
├── index.html, work.html, about.html, project.html, resume.html, 404.html
├── admin.html              content editor
├── content.json            all content: profile, contact, education, milestones, projects, skills
├── vercel.json             clean URLs, security headers, caching rules
├── assets/
│   ├── site.css            the design system
│   ├── site.js            shared behaviour: content loading, header, contact, lists, lightbox
│   ├── airframe.js        AVION in 3D (three.js), with avion.glb and its line drawings
│   ├── flight.js          replay of a recorded approach, from data/avion-approach.json
│   ├── scope.js           modulator: oscilloscope, spectrum and audio
│   ├── img/                project photographs (WebP, max 1280 px wide)
│   │   └── thumb/          720 px versions for lists and small screens
│   ├── video/              the AERONEX film
│   └── favicon-32.png, favicon-192.png, apple-touch-icon.png, avatar.webp, portrait-hero.webp
├── fonts/                  self-hosted WOFF2 fonts and their licence (OFL.txt)
├── vendor/                 three.js, with its licence
├── tools/build_resume.py   builds Dwij_Vyas_Resume.pdf from content.json (fonts in tools/fonts)
├── docs/home.jpg           screenshot used in this README
├── Dwij_Vyas_Resume.pdf, og-image.jpg, favicon.ico, robots.txt, sitemap.xml
├── CLAUDE.md               working notes for AI coding agents
├── AUDIT/                  the December 2026 audit: findings, design system, measurements
├── CREDITS.md              third-party software and fonts
└── .vercelignore           keeps docs, tools and these notes out of the deployed site
```

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Any static server works. Opening the files directly with `file://` does not, because the pages fetch `content.json`.

## Editing content

**From the browser.** Open `/admin` on the live site and sign in. In Settings, paste a fine-grained GitHub token that has access to this repository only, with **Contents: Read and write**. By default the token is kept only until the tab closes. **Publish to live site** commits `content.json` (and any new images, as WebP files under `assets/img/` with a small copy under `assets/img/thumb/`) to `main`; Vercel redeploys in about a minute.

In the editor you can:
- edit the profile, contact links, education, recognition and skills;
- add, reorder and remove projects, with images, specifications and links;
- write a case study as **chapters** (title, paragraph, optional image);
- choose the **featured project**, shown large at the top of Selected work on the home page.

**By hand.** Edit `content.json` with a script rather than a text editor (Python `json` load, change, dump with `ensure_ascii=False` and a 2-space indent), and match the shape of existing entries. Pull first: the editor also commits this file.

**Résumé PDF.** Rebuilt automatically: when `content.json` changes on `main` (including every Publish from `/admin`), the GitHub Action in `.github/workflows/resume.yml` runs `tools/build_resume.py` and commits the new `Dwij_Vyas_Resume.pdf`, and Vercel redeploys. To build it locally:

```bash
pip install reportlab
python3 tools/build_resume.py
```

## Deployment

Vercel project `dwijvyasportfolio`, connected to this repository with no framework preset and no build command. Every push to `main` goes to production; every other branch gets a preview URL. `vercel.json` sets clean URLs, security headers, `no-cache` on `content.json` and `noindex` on the editor.

## Accessibility and performance

- Every animation has a still alternative under `prefers-reduced-motion`.
- `content.json` is requested while the HTML is still parsing; parts that need it stay out of the layout until it arrives, so nothing jumps.
- Phones get 720 px pictures. The 3D model (about 0.8 MB) loads on phones only when asked for.
- The 3D scene draws only when it is turned, and the modulator moves only while its sound is on.
- Measured results are in [AUDIT/FINAL_QA_REPORT.md](AUDIT/FINAL_QA_REPORT.md).

## Credits

Third-party code and fonts are listed with their licences in [CREDITS.md](CREDITS.md).

All other content (text, photographs, project material and the airframe model) © Dwij Vyas. All rights reserved.
