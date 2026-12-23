# Final checks

Branch `claude/portfolio-overhaul`.

## Lighthouse, mobile

| Page | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking time | Layout shift | Size |
|---|---|---|---|---|---|---|---|---|
| Home | 98 | 100 | 100 | 100 | 2.22 s | 13 ms | 0.000 | 0.64 MB |
| Work | 97 | 100 | 100 | 100 | 2.55 s | 0 ms | 0.001 | 0.55 MB |
| About | 100 | 100 | 100 | 100 | 1.58 s | 0 ms | 0.000 | 0.20 MB |
| DWIJ-F405 | 99 | 100 | 100 | 100 | 2.11 s | 2 ms | 0.000 | 0.28 MB |
| AVION | 97 | 100 | 100 | 100 | 2.56 s | 0 ms | 0.000 | 0.32 MB |
| Résumé | 99 | 100 | 100 | 100 | 1.88 s | 0 ms | 0.000 | 0.17 MB |

## Lighthouse, desktop

| Page | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking time | Layout shift | Size |
|---|---|---|---|---|---|---|---|---|
| Home | 100 | 100 | 100 | 100 | 0.59 s | 0 ms | 0.001 | 0.78 MB |
| Work | 100 | 100 | 100 | 100 | 0.68 s | 0 ms | 0.001 | 0.57 MB |
| About | 100 | 100 | 100 | 100 | 0.44 s | 0 ms | 0.007 | 0.22 MB |
| DWIJ-F405 | 100 | 100 | 100 | 100 | 0.56 s | 0 ms | 0.001 | 0.39 MB |
| AVION | 100 | 100 | 100 | 100 | 0.72 s | 0 ms | 0.001 | 0.52 MB |
| Résumé | 100 | 100 | 100 | 100 | 0.44 s | 0 ms | 0.001 | 0.19 MB |

Lighthouse, median of three runs a page, headless Chromium, against a local server that copies Vercel's clean URLs. "Mobile" is Lighthouse's simulated slow phone and network. The test machine draws 3D in software, so pages with 3D look slower here than on a real phone or laptop.

Later edits were small: the modulator stopped moving by itself, and some spacing changed.

## Against the targets

| Target | Result |
|---|---|
| All four scores 95 or more | Met on every page measured |
| Largest paint 2.5 s or less | Met, except Work and AVION on mobile, both 2.55 to 2.56 s |
| Layout shift 0.1 or less | Met. Worst 0.007 |
| Interaction 200 ms or less (INP) | **Unverified.** It needs real visitors. Blocking time, the lab stand-in, is 13 ms at worst |

## Functional checks

All passed in Chromium, twice in a row.

| Area | Checked |
|---|---|
| Keyboard | Skip link, a visible focus mark on all 52 stops of Home, menu, filters, lightbox (focus stays in, Escape closes, focus returns), flight slider |
| Modulator | FM is densest at the message peak. Bessel terms: power sums to 1, J0 is zero at 2.4048. Carson bandwidth is 16 kHz at β = 3. Listen starts and stops |
| Flight replay | Runs in real time. First sample 7.96 m, last 1.47 m, matching the log |
| 3D | Draws nothing when idle, turns by dragging, loads on phones only on request, falls back to the drawing if the file fails |
| Content | Unpublished draft from the editor appears. Markup in content is shown as text. `javascript:` links are removed. A failed load is explained |
| Projects | All eight open. An unknown address is explained. Old `#project/` links redirect |
| Preferences | No animation with reduced motion. Name and statement readable without scripts. Résumé prints without site furniture |
| Layout | 13 pages at seven widths: none wider than the screen, no failed images or requests, no console errors except the expected 404 |
| axe | 0 failing elements across 12 pages at two widths |

## Unverified

- Firefox and Safari.
- Real phones, and a screen reader used by a person.
- PageSpeed Insights and the live address.
- Publishing from `/admin`. Its code was not changed, and reading its drafts was tested.

## As a design judge

| Question | Answer |
|---|---|
| Is it clear in five seconds who this is and what they do? | Yes: name, statement, degree and internship status are on the first screen |
| Could another engineer put their name on it? | No: the drawing, the model and the flight data are AVION's own |
| Is every claim supported? | Everything on the pages I rewrote. The open questions are listed below |
| Does it work without motion, 3D or a mouse? | Yes |
| Is it readable on a phone? | Yes |
| What is still weak? | The chatbot, CNC and TerraAvis pages are short, with few pictures and no chapters |

## Questions only Dwij can answer

1. **CNC plotter:** was it built? Only a CAD image was found, so no status is shown.
2. **AI chatbot:** the text says "custom-designed PCB", but the photographs look like a hand-wired prototype board. Is the PCB real, and is any of the firmware from an open-source project?
3. **TerraAvis:** it is called a drone–tank, but it has wheels. Keep the name?
4. **DoseGuard:** the text mentions its AI service, a figure of about 29 cm, and who led the team. Please check all three.
