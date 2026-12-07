# Design system: Liquid Glass

The site follows Apple's Liquid Glass language: content stays solid and quiet, and the controls you touch float above it as glass that bends the light behind it.

## Colour (meaning only, never decoration)
| Token | Hex | Use |
|---|---|---|
| Canvas | `#F2F2F7` | page background (iOS grouped background) |
| Label | `#1D1D1F` | text |
| Secondary label | `#6E6E73` | supporting text |
| Action blue | `#007AFF` | primary buttons, links, the current step |
| Glass tint | `rgba(255,255,255,.5)` | every floating control |

Roles keep one system colour each, everywhere (map lanes, one-pager, roles page):
Marketing Analyst `#007AFF` · Lead Register (automatic) `#34C759` · Data Quality `#30B0C7` · Marketing Manager `#FF9500` · Sales `#FF2D55` · AI `#AF52DE`.
Outcomes: yes/fit `#34C759`, wait/amber `#FF9500`, stop/closed `#FF3B30`.

## Type
One family: the system face (SF Pro on Apple devices), with Inter (optical sizes) loaded for everything else.
Large title 56/1.05 bold −0.03em · Title 28 semibold · Headline 17 semibold · Body 17/1.47 · Subhead 15 · Footnote 13.
Sentence case everywhere. No all-caps labels, no gradient or single-word-accent headlines.

## Layout
- Content layer: grey canvas, white opaque cards, the 3D flowchart plane.
- Glass layer: top navigation capsule, bottom dock, step sheet, segmented controls, side-exit bubbles on the map.
- Large titles are left-aligned, like an iOS screen; the interactive object (carousel, deck, map) takes the rest.

```
┌───────────────[ glass nav capsule ]───────────────┐
│ Large title, left                                  │
│ one-line explanation                               │
│                                                    │
│        content: cards / map / deck (opaque)        │
│                                                    │
└──────────[ glass dock / segmented control ]────────┘
```

## Principles
1. Glass only for things you touch. Content is never glass.
2. The one bold element: the **liquid lens**, a refracting glass drop that marks the selected option and stretches as it slides to a new one (nav, filters, tabs, layout switches).
3. Colour only where it carries meaning (role, outcome).
4. Motion answers an action. No ambient particles, grain, glows, auto-spin or swinging.
5. Concentric corners: an inner radius = outer radius − padding.

Refraction uses an SVG displacement filter in Chromium browsers; Safari and Firefox get the same glass without the bend.
