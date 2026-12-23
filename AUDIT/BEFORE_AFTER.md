# Before and after

## Mobile

| Page | Performance | Largest paint | Blocking time | Layout shift | Size |
|---|---|---|---|---|---|
| Home | 42 → 98 | 8.79 → 2.22 s | 5719 → 13 ms | 0.004 → 0.000 | 1.74 → 0.64 MB |
| Work | 64 → 97 | 4.05 → 2.55 s | 27 → 0 ms | 0.548 → 0.001 | 2.54 → 0.55 MB |
| About | 75 → 100 | 2.85 → 1.58 s | 46 → 0 ms | 0.403 → 0.000 | 0.49 → 0.20 MB |
| DWIJ-F405 | 69 → 99 | 3.30 → 2.11 s | 0 → 2 ms | 0.608 → 0.000 | 0.87 → 0.28 MB |
| AVION | 58 → 97 | 4.88 → 2.56 s | 0 → 0 ms | 0.617 → 0.000 | 0.88 → 0.32 MB |
| Résumé | 95 → 99 | 2.63 → 1.88 s | 0 → 0 ms | 0.000 → 0.000 | 0.37 → 0.17 MB |

## Desktop

| Page | Performance | Largest paint | Blocking time | Layout shift | Size |
|---|---|---|---|---|---|
| Home | 57 → 100 | 1.47 → 0.59 s | 1326 → 0 ms | 0.010 → 0.001 | 1.74 → 0.78 MB |
| Work | 82 → 100 | 0.66 → 0.68 s | 0 → 0 ms | 0.362 → 0.001 | 2.54 → 0.57 MB |
| About | 83 → 100 | 0.58 → 0.44 s | 0 → 0 ms | 0.355 → 0.007 | 0.49 → 0.22 MB |
| DWIJ-F405 | 77 → 100 | 0.74 → 0.56 s | 0 → 0 ms | 0.588 → 0.001 | 0.90 → 0.39 MB |
| AVION | 76 → 100 | 1.00 → 0.72 s | 0 → 0 ms | 0.588 → 0.001 | 0.90 → 0.52 MB |
| Résumé | 79 → 100 | 0.60 → 0.44 s | 0 → 0 ms | 0.510 → 0.001 | 0.39 → 0.19 MB |

## What changed

| | Before | After |
|---|---|---|
| Accessibility failures (axe) | 64 | 0 |
| Pages wider than the screen | 1 | 0 |
| First project on Home | About 5,900 px down | About 1,300 px down |
| Loading screen | 0 to 100 % counter | None |
| 3D on Home | Another drone, pinned while you scroll | AVION's own model, which you turn yourself |
| Flight evidence | None | A recorded approach and twelve stopping distances |
| Modulator | FM drawn wrongly | Correct, with spectra |
| Project status | Not shown | Shown everywhere |
| Third-party libraries | three.js, Lenis | three.js |

## Pictures

| Page | Before | After |
|---|---|---|
| Home, 1440 px | ![Before](screenshots/before/home-1440.jpg) | ![After](screenshots/after/home-1440.jpg) |
| Home, 390 px | ![Before](screenshots/before/home-390.jpg) | ![After](screenshots/after/home-390.jpg) |
| Work, 1440 px | ![Before](screenshots/before/work-1440.jpg) | ![After](screenshots/after/work-1440.jpg) |
| About, 1440 px | ![Before](screenshots/before/about-1440.jpg) | ![After](screenshots/after/about-1440.jpg) |
| AVION, 1440 px | ![Before](screenshots/before/avion-1440.jpg) | ![After](screenshots/after/avion-1440.jpg) |
| AVION, 390 px | ![Before](screenshots/before/avion-390.jpg) | ![After](screenshots/after/avion-390.jpg) |
