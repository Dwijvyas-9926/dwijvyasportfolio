# Project inventory

Audit of `main` at `227230b`, December 2026. Work is on the branch `claude/portfolio-overhaul`.
The working tree was clean when work started, so there were no uncommitted changes to preserve.

## Stack

| Item | Finding |
|---|---|
| Framework | None. Static HTML, CSS and JavaScript, with no build step |
| Hosting | Vercel: `main` is production, every other branch gets a preview |
| Content | One file, `content.json`, edited by hand or from `/admin` |
| Editor | `admin.html` commits `content.json` through the GitHub API. The passphrase gate, config blocks and publish logic were not touched |
| Type checking, lint, package tests | Not applicable: there is no package or TypeScript in the repository |
| Automation | `.github/workflows/resume.yml` rebuilds the résumé PDF when `content.json` changes on `main` |
| Dependencies at audit | three.js r170 and Lenis, both vendored |
| Dependencies now | three.js r170 only. Nothing was added |

## Pages

| Route | Purpose |
|---|---|
| `/` | Home |
| `/work` | All projects, filtered by discipline |
| `/project?p=<id>` | One case study |
| `/about` | Biography, experience, education, skills |
| `/resume` | Online résumé and PDF |
| `/admin` | Editor, not indexed |
| `404` | Not found |

## Projects and what the evidence supports

Status is now a field on each project in `content.json` and is shown wherever the project appears.

| Project | Status shown | What supports it |
|---|---|---|
| AERONEX | Released | Its public website and repository |
| AVION | Built and flown | Photographs, source code and flight logs, 5 to 9 October 2026 |
| DWIJ-F405 | Designed, not yet powered on | Repository states that the board has not been powered |
| TerraAvis | Prototype, flown | Project folder, photographs |
| 4-Bit Microprocessor | Built and working | Project report, board photographs, simulation |
| DoseGuard | Live web app | Deployed site, project report |
| Friendly AI Chatbot | Prototype | Photographs of the device |
| Dual-Axis CNC Plotter | None shown | Only a CAD image was found, so no claim is made |

## Statements that were wrong on the old site

| Old statement | Evidence | Action |
|---|---|---|
| The 3D model labelled AVION | It was the generic AERONEX model | Replaced with AVION's own CAD model |
| AVION carries a thermal camera and detects people | It finds a colour-marked target. Thermal is planned | Removed |
| Vision runs at 30 frames a second | The code sets 15 | Corrected |
| "400 Hz" and "4S LiPo" in the airframe labels | No source found | Removed |
| "Each one designed, built and tested by hand" | DWIJ-F405 has not been powered on | Removed |
| "Systems built: 8" | Same reason, and the CNC plotter is unverified | Removed |
| "Each taken from an idea to a working prototype" (Work page) | Same reason | Rewritten |
| TerraAvis "tracked ground movement" | The vehicle has wheels | Corrected |

## Unused files left in place

Seven earlier project images are no longer referenced by `content.json`:
`cpu-1`, `cpu-2`, `cpu-mwykz2ei-1`, `cpu-mwykz7nz-2`, `pmt9zekyv-2`, `pmt9zekyv-3`, `pmt9zekyv-4`.
They are your originals, so they were not deleted.
