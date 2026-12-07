# ABC Lead Generation — TO-BE Flow (interactive 3D web pack)

**Live site:** https://adityadoshi-flame.github.io/abc-tobe-flow/

Or download the repo and open **index.html** in Google Chrome (double-click works, no server needed).
Fonts load from Google Fonts when online; it falls back to system fonts offline.

## Pages
| File | What it is |
|---|---|
| index.html | Hub: drag/scroll the 3D carousel of chapter portals around the glowing "lead" core |
| part1.html | TO-BE map Part 1 (steps 1–8): 3D swimlanes, a flying camera, steps that rise out of the plane one by one |
| part2.html | TO-BE map Part 2 (steps 9–15): approval → contact → the three-way outcome split → won/lost |
| exceptions.html | The Rule Deck: 11 exception cards (Fan / Helix / Wall), filter by owner, click to fly + flip |
| tested.html | Test Bench: feed the real case records through the rule-engine scanner; verdict cards flip Today → TO-BE |
| changes.html | Six Changes: rotating 3D blocks (change → problem → why) with a "wave" turn-all control |
| roles.html | Roles & Lead Life: a giant rotating prism (orbiting roles · metro line of stages · pinned assumptions) |

## On a phone
Every page has a phone layout (portrait or sideways). The pages stack into a normal scrolling page, the map's step panel becomes a bottom sheet (tap its bar to fold it away), and you **pinch to zoom** and drag to move on the maps and the one-pager. The one-pager also has **Read as list**: the whole chart as plain, readable text.

## Controls on the map pages
- **→ / Space** next step, **←** back, click the dashed ghost box to reveal the next step
- **Choices** in the side panel reveal branches; side exits pop off the plane as holograms
- **Drag** pan · **Shift-drag / right-drag** orbit · **Scroll** zoom · **O** overview · **P** autoplay · **R** replay · **Esc** hide panel
- Everywhere: **M** sound on/off (off by default), **F** full screen

## Files
- `css/core.css` shared shell · `css/flow.css` 3D flowchart stage · `css/pages.css` other pages
- `js/data.js` **all content** (edit text here) · `js/flow-engine.js` the flowchart engine
- `js/core.js` nav, Liquid Glass refraction + liquid lens, page fade, sound; `js/icons.js` icon set
- `DESIGN.md` the design system (Apple Liquid Glass: colours, type, glass rules)
- `js/pages/*.js` per-page interactions · `assets/` logo, grid and grain textures

## Changing it
All text is in `js/data.js`. See `CLAUDE.md` for a full map of what to edit. Every push to `main` republishes the live site automatically.

## One-pager
[onepager.html](https://adityadoshi-flame.github.io/abc-tobe-flow/onepager.html): the whole TO-BE design on one sheet (AS-IS flow unchanged; friction / AI assist / human / guardrail per step). Click a step to zoom, ←/→ or 1–9 to step through, Esc for the whole page, **Print / PDF (A3)** for a printable copy.
