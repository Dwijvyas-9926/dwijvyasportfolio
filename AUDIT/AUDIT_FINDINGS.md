# Findings

Priorities: **P0** false or broken, **P1** seriously hurts visitors, **P2** clear weakness, **P3** polish.

## P0

| # | Where | Problem | Why it matters |
|---|---|---|---|
| 1 | Home, airframe | Another drone's model was presented as AVION, with parts AVION does not have | An engineer who checks one claim and finds it false stops trusting the rest |
| 2 | Home, Work | Copy said every project was built and working. DWIJ-F405 is unpowered | Same |
| 3 | Home, modulator | The FM trace was drawn from the wrong phase: carrier densest where the message crosses zero, not where it peaks | A communications professor would notice at once |
| 4 | Home, modulator | At low carrier and full depth, FM deviation was larger than the carrier frequency | The picture was not physically meaningful |

## P1

| # | Where | Problem | Why it matters |
|---|---|---|---|
| 5 | Home, phone | Hero text sat on the dark jacket and could not be read | First screen, most common device |
| 6 | Home | The first project appeared about 5,900 px down | A recruiter with 30 seconds never saw a project |
| 7 | Work, About, projects | The page jumped while loading: layout shift 0.36 to 0.62, limit 0.1 | Looks broken and loses the reader's place |
| 8 | Home, phone | Largest paint at 8.8 s in the test, blocking time 5.7 s | Slow, hot, drains the battery |
| 9 | Home | Contrast failures: 58 of the 64 accessibility failures found | Text unreadable for some visitors |
| 10 | Every page | Single letters (H, W, A…) navigated away | WCAG 2.1.4: speech users trigger them by accident |

## P2

| # | Where | Problem |
|---|---|---|
| 11 | Home | A 0 to 100 % preloader that measured nothing |
| 12 | Home, Work, contact | Stock video of circuits that are not Dwij's |
| 13 | Home | Glass blob, film grain, smoke cursor, magnetic buttons: decoration that says nothing about engineering |
| 14 | Every page | Scroll smoothing changed how the mouse wheel feels, and the system cursor was hidden |
| 15 | Home | Airframe pinned for 230 % of the screen height, with labels cut off |
| 16 | Work | Rows had no pictures and did not say how finished a project is |
| 17 | Projects | Long case studies had no contents list |
| 18 | CPU page | Wider than the screen at 320 px |
| 19 | Headings | Letters such as g and p were cut off at the bottom |

## P3

| # | Where | Problem |
|---|---|---|
| 20 | Every page | Clock, coordinates and version text used as filler |
| 21 | `sitemap.xml` | AERONEX and DWIJ-F405 missing |
| 22 | Metadata | Middle dots joining labels, an editorial rule of this project |
| 23 | Projects | Social preview text is set by script, so link previews show the generic card |

## Five visitors

| Visitor | Before | After |
|---|---|---|
| Recruiter, 30 seconds | Loader, then a glass shape and a slogan | Name, what Dwij builds, degree, internship status, then experience, results and the first project |
| Professor | Found the FM error and unsupported figures | Correct modulation with spectra, and real flight data that says what it cannot prove |
| Employer | Could not tell finished work from plans | A status on every project |
| Developer | Four continuous animation loops | One 3D scene that draws only when moved, no scroll library |
| Phone visitor | Unreadable hero, heavy page | Readable, and the 3D model loads only on request |
