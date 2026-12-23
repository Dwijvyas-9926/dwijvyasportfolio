# Implementation log

| Step | What was done |
|---|---|
| 1 | Measured the old site and read all of its code |
| 2 | Checked project claims against code, CAD, logs and photographs, then corrected `content.json` |
| 3 | Converted AVION's CAD to a 0.8 MB web model and two line drawings |
| 4 | Took one approach and twelve stopping distances from the flight logs. Home coordinates were left out |
| 5 | Rewrote `site.css` and `site.js`, then every page except the editor |
| 6 | Wrote `airframe.js` and `flight.js`, corrected `scope.js` |
| 7 | Cut image and font sizes after the first measurement |
| 8 | Fixed what testing found: a page too wide at 768 px, the contents highlight, the moving scope |
| 9 | Repeated all checks |

## Removed

`blob.js`, `drone.js`, `system.js`, `aeronex.glb`, the Lenis library, and the two stock clips with their posters. All remain in Git history.

## Left in place

- `fonts/Archivo-var.woff2` is no longer used and can be deleted.
- Seven earlier project pictures are no longer used. They are listed in `PROJECT_INVENTORY.md`.
