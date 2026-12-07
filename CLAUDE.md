# ABC Lead Generation — TO-BE Flow: how to change this site

Static site, no build step, no dependencies. Plain HTML/CSS/JS that runs from `file://` and on GitHub Pages.
**Publishing = pushing to `main`.** `.github/workflows/pages.yml` publishes the site to GitHub Pages (Settings → Pages → Source: GitHub Actions) on every push, in ~1 min. `.nojekyll` keeps files served as-is.

## Where things live
| Want to change… | Edit |
|---|---|
| Any wording (titles, step text, choices, exceptions, tested records, changes, roles, assumptions, stages) | `js/data.js` — all content is here |
| Map layout: which lane/column a step sits in, arrows, side exits | `js/data.js` → `part1` / `part2` → `nodes`, `edges`, `steps` |
| Intro/finale text on the map pages | `part1.html`, `part2.html` (small inline `<script>`) |
| Colours, fonts, shared look (nav, glass, buttons) | `css/core.css` (`:root` variables at the top); the rules are in `DESIGN.md` |
| Look of the 3D flowchart (cards, lanes, holograms, panel, dock) | `css/flow.css` |
| Look of hub / rule deck / test bench / changes / roles | `css/pages.css` (one section per page) |
| Flowchart behaviour (camera, reveal order, autoplay, keys) | `js/flow-engine.js` |
| Per-page interaction | `js/pages/hub.js`, `deck.js`, `bench.js`, `changes.js`, `roles.js` |
| Nav, Liquid Glass refraction filter, liquid lens on segmented controls, page fade, sound | `js/core.js` |
| Icons | `js/icons.js` (add a path string, use `ICON('name')`) |
| Chapter list / order in the nav and hub | `js/data.js` → `chapters` |

## Look: Apple Liquid Glass (see `DESIGN.md`)
- Content (cards, panels' text, the one-pager sheet) is opaque white on the #F2F2F7 canvas. Only controls are glass: add class `glass` (`glass thick` for overlays that hold text).
- Segmented controls `.filters`, `.layoutsw`, `.wavebar`, `.tabs3` get glass and a moving "liquid lens" automatically; for a new one call `autoLens(el, 'button')`.
- Colour means something: blue = action/current, green = pass, orange = decision/warning, red = fail; chapter and role colours are in `js/data.js`.
- Avoid: all-caps labels, ` · ` joined meta text, accent words in headlines, gradient text, motion that runs on its own.
- `.claude/skills/frontend-design` is the design skill used for this look.

## Map data model (`js/data.js`)
- Grid: column width 420px, lane height 240px. A node: `{ lane, col, num, kind: 'human' | 'auto' | '… decision', icon, title, text }`.
- Portals (link to another page): `{ lane, col, portal: true, href }`.
- Side exits float above the plane as holograms: `{ exit: true, fx, fy, z, tone: 'bad' | 'warn' | 'neutral', … }` — `fx, fy` are world pixels of the footprint.
- Edges: `{ from, to, a, b }` with sides `l r t b`; optional `da/db` (offset along the side), `via: [[x,y],…]` waypoints, `mx` (bus x), `label`, `lp: [x,y]` label position, `tone: main|green|amber|red|muted|portal`, `dashed`.
- Steps reveal in order: `{ show: [ids], focus, role, title, body, chips?, rules?, choices?: [{label, tone, reveal:[ids], note}], before }`.
- New step = add node(s) + edge(s) + a step entry. The rail, ghost box, panel and autoplay follow automatically.

## One-pager (`onepager.html`)
- Content: `js/data.js` → `onepager` (`principles`, `lanes`, `shapes` with `friction / ai / human / guard` per step, `flow` arrows, `notes` = decision-detail brackets, `roleSummary`).
- Layout/behaviour: `js/pages/onepager.js` (sheet 4050×3120, `LANE_H`, `COL_STEP`, walkthrough order `ORDER`). Look: `css/onepager.css` (print = one A3 landscape page; keep `#sheet` size and the print `scale` in step).
- Fidelity rule: no shapes beyond the AS-IS flow. Add detail as text, not as boxes.

## Phones
- `js/core.js` sets `window.PHONE` and `body.phone` when the screen is ≤ 760px wide, or a phone is held sideways (touch screen ≤ 500px tall). Crossing that line reloads the page.
- Each CSS file ends with a `body.phone …` section (core, pages, flow, onepager). Pages taller than one screen call `phoneScroll()` and scroll normally; fixed panels become stacked blocks.
- Page scripts branch on `PHONE` only for geometry (ring/fan sizes, vertical metro, panel as bottom sheet, step zoom to full width). Keep new pages working at 390px wide and add a phone rule for any fixed-position element.
- The one-pager also has **Read as list** (`#list`), the same content as a scrolling page.

## Adding a new page
Copy `exceptions.html`, set `data-page` and `data-hue`, point it at a new `js/pages/<name>.js`, and add an entry to `chapters` in `js/data.js` (nav + hub pick it up).

## Checking a change
```bash
node tools/shoot-pages.js index.html part1.html exceptions.html:helix
```
Add `--phone` (or `--phone-land`) to shoot the same pages on an iPhone-sized screen. Screenshots go to `tools/shots/` (git-ignored). Look at them, and make sure the script prints `ok` (no JS errors).
Keep the site working from `file://` (no ES modules, no fetch of local files).

## Workflow for change requests
1. Edit the files above (usually only `js/data.js`).
2. `node --check` the JS you touched, run the screenshot script (desktop and `--phone`), look.
3. Commit with a plain message describing the change, push to `main`. The live page updates in ~1 minute.
