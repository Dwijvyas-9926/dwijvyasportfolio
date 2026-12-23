# Design system

All of it lives in `assets/site.css`. The idea: an engineering annual. The boldest element is the name with AVION's real CAD drawing behind the portrait; everything around it stays quiet.

## Colour

| Token | Value | Use |
|---|---|---|
| `--bg` | `#F3F2EF` | Page |
| `--card` | `#FFFFFF` | Raised surfaces |
| `--fill` | `#E8E7E3` | Quiet fills, image placeholders |
| `--ink` | `#111214` | Text and dark panels |
| `--ink-2` | `#5A5C61` | Secondary text, 6:1 on the page colour |
| `--accent` | `#F05627` | Marks, data lines and one button. Never text on a light ground |

## Type

| Face | Use |
|---|---|
| Archivo, expanded | The name and the footer wordmark |
| Barlow Condensed | Headings |
| Barlow | Everything you read |
| Bench Mono | Numbers on chart axes |

Sizes run from `--t-label` (14 px) to `--t-display` (up to 136 px).

## Space and shape

- 8 px steps, `--s1` to `--s8`. `--sect` separates sections.
- Content is at most 1,360 px wide, with a gutter of 20 to 64 px.
- Pictures have a 14 px radius. Buttons and the header are pills. Rules separate; there are no card shadows.

## Status mark

A filled square means the thing exists and works. An open square means it does not yet. The words are always beside it, so nothing depends on colour.

## Motion

| Moment | What moves |
|---|---|
| Home loads | The CAD drawing opens once, 1.3 s |
| Home scrolls | The drawing turns up to 14°, driven by scroll in CSS |
| Choosing a view of AVION | The model eases to the new angle |
| Playing the flight log | The marker follows the recorded samples |
| Opening a project | The picture you clicked becomes the cover |

Nothing else animates. With reduced motion on, all of these become still.

## Rules

- No small label above every heading, no middle dots, no numbers unless order matters.
- Charts have one axis each, direct labels, and a table or text equivalent.
- Anything computed is called computed. Anything recorded names its date and its limits.
