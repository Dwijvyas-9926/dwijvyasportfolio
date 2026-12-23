# Baseline: the site before this work

Commit `227230b`.

## Method

Lighthouse, median of three runs a page, headless Chromium, against a local server that copies Vercel's clean URLs. "Mobile" is Lighthouse's simulated slow phone and network. The test machine draws 3D in software, so pages with 3D look slower here than on a real phone or laptop.

## Mobile

| Page | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking time | Layout shift | Size |
|---|---|---|---|---|---|---|---|---|
| Home | 42 | 96 | 100 | 100 | 8.79 s | 5719 ms | 0.004 | 1.74 MB |
| Work | 64 | 100 | 100 | 100 | 4.05 s | 27 ms | 0.548 | 2.54 MB |
| About | 75 | 100 | 100 | 100 | 2.85 s | 46 ms | 0.403 | 0.49 MB |
| DWIJ-F405 | 69 | 100 | 100 | 100 | 3.30 s | 0 ms | 0.608 | 0.87 MB |
| AVION | 58 | 100 | 100 | 100 | 4.88 s | 0 ms | 0.617 | 0.88 MB |
| Résumé | 95 | 100 | 100 | 100 | 2.63 s | 0 ms | 0.000 | 0.37 MB |

## Desktop

| Page | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking time | Layout shift | Size |
|---|---|---|---|---|---|---|---|---|
| Home | 57 | 96 | 100 | 100 | 1.47 s | 1326 ms | 0.010 | 1.74 MB |
| Work | 82 | 100 | 100 | 100 | 0.66 s | 0 ms | 0.362 | 2.54 MB |
| About | 83 | 100 | 100 | 100 | 0.58 s | 0 ms | 0.355 | 0.49 MB |
| DWIJ-F405 | 77 | 100 | 100 | 100 | 0.74 s | 0 ms | 0.588 | 0.90 MB |
| AVION | 76 | 100 | 100 | 100 | 1.00 s | 0 ms | 0.588 | 0.90 MB |
| Résumé | 79 | 100 | 100 | 100 | 0.60 s | 0 ms | 0.510 | 0.39 MB |

## Other checks

| Check | Result |
|---|---|
| Layout | 13 pages at 320, 375, 390, 768, 1024, 1440 and 1920 px. One page wider than the screen: the CPU case study at 320 px |
| Console | No errors, except the expected 404 status on the not-found page |
| Requests | None failed |
| axe (WCAG 2.2 AA and best practice) | 64 failing elements, all on Home: 58 for contrast, 6 for labels that did not match their text |
| Home length at 1440 px | About 8,300 px, with the first project about 5,900 px down |

## Not measured

- The live address: this environment's network does not allow it.
- PageSpeed Insights: the service answered 429, too many requests.
- Firefox and Safari: not installed here.

Screenshots: `screenshots/before/`.
