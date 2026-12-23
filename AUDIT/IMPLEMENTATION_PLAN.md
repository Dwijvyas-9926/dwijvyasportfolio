# Implementation plan

Order: P0 first, then P1 to P3. Everything is done unless it says otherwise.

| Where | Problem | Priority | Solution | Verified by |
|---|---|---|---|---|
| Home hero | Unreadable on phones, decoration without meaning | P1 | Rebuilt around the name, portrait and AVION's CAD drawing | Screenshots at seven widths |
| Home order | Projects far down | P1 | Record and selected work moved up | Screenshot |
| Home 3D | Wrong aircraft, pinned scroll, clipped labels | P0 | AVION's model with four views; draws only when moved | Functional test |
| Home flight record | No evidence of real flight | P1 | Replay of a recorded approach, with its limits stated | Values compared with the log |
| Home modulator | FM phase wrong, deviation above carrier | P0 | Equation and ranges corrected, spectrum added | Numerical test |
| Home modulator | Moved with no way to pause it | P1 | Still unless its sound is on | Functional test |
| Every page | Layout jumped while loading | P1 | Parts that need content wait for it; pictures have fixed shapes | Lighthouse |
| Every page | Contrast failures | P1 | New secondary text colour, no text over pictures | axe |
| Every page | Single-key shortcuts | P1 | Removed | Functional test |
| Every page | Loader, stock video, blob, cursor, grain, scroll library | P2 | Removed | Requests checked |
| Work | No pictures or status | P2 | Both added to each row; filter kept in the address | Functional test |
| Projects | No contents list, no status, CPU page too wide | P2 | All three fixed | Functional test, screenshots |
| About | Decorative waves, skills without proof | P2 | Waves removed, skills link to projects | Screenshot |
| AVION text | Claims beyond the evidence | P0 | Rewritten from code, CAD and logs | Compared with sources |
| Pictures and fonts | Phones got full-size files | P1 | 720 px versions, name font cut from 90 KB to 8 KB | Lighthouse |
| SEO | Two projects missing from the sitemap, old preview card | P3 | Both fixed | Files checked |
| SEO | Shared project links show the general card | P3 | **Not done.** Needs one static page per project | — |
| Editor | Project status cannot be edited in `/admin` | P3 | **Not done.** The editor was left alone; status lives in `content.json` | — |
