# Design System

<!-- impeccable:design-schema 1 -->

## World

**Ink & Ember** — a late-night editorial desk for career decisions. Warm paper-white type on a deep ink canvas, a single ember accent for action, and moss green reserved for "you're eligible". Reads like a well-set broadsheet, not a SaaS dashboard. Public-facing and calm, but with enough heat to feel alive.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| ink | `#070b14` | App canvas base |
| ink-2 | `#0b1120` | Insets, inputs, select fields |
| surface | `rgba(255,255,255,0.03)` | Cards and panels |
| surface-hover | `rgba(255,255,255,0.05)` | Hovered cards |
| line | `rgba(255,255,255,0.10)` | Hairline borders |
| paper | `#f4ede1` | Primary text |
| paper-muted | `#b9b0a2` | Secondary text |
| paper-dim | `#857d70` | Captions, labels |
| ember | `#ff6b4a` | Primary action, links, focus, brand |
| ember-bright | `#ff8a6b` | Hover state |
| ember-deep | `#e4542f` | Pressed state |
| moss | `#9bd97a` | Eligible / positive |
| amber | `#f2b45a` | Medium chance / warning |
| rose | `#f07070` | Low chance / error |

Implementation: Tailwind color scales are remapped in `globals.css` (`slate` → warm paper neutrals, `indigo` → ember, `emerald` → moss, `amber`/`rose` tuned). Custom ink values are exposed as `--ink`, `--ink-2`, `--line`.

## Typography

- **Display:** Fraunces (optical serif), weight 500–600, tight tracking. Used for the hero headline and section/empty-state titles only.
- **Body/UI:** Inter, 400–600. Tabular numerals for scores, counts, and deadlines.
- Body measure 65–75ch; display max ~4.5rem; tracking floor -0.03em on large display.
- Hero headline: balance with `text-wrap: balance`.

## Space & Shape

- 4px base rhythm; section gaps 20–24px, tight groups 8–12px.
- Radius: 12px cards/panels, 10px controls, full for chips.
- Cards are separated by hairlines and tint, not heavy shadows. One soft ember-tinted lift on hover for job cards.
- No nested cards, no one-sided accent bars, no hero-metric card grid.

## Components

- **Header:** ink bar with hairline, ember monogram tile + wordmark, quiet nav.
- **Hero:** serif headline + one-sentence value + two actions (ember primary, quiet secondary) + a single trust line. No eyebrow/kicker.
- **Summary ledger:** one inline row of facts (openings · eligible · top match · updated) separated by dividers — not four stat cards.
- **JobCard:** title + company on the left; a compact score block on the right (large number, "match" label, thin meter) plus chance chip. Skill chips: moss for matched, rose for missing. Hover raises slightly with an ember-tinted border.
- **ScoreGauge:** replaced a circular ring with a numeric score block + thin linear meter.
- **Controls:** ember focus ring, ink-2 fields, quiet 1px borders.

## Motion

One authored moment: the hero settles in (translate + opacity, exponential ease-out ~600ms) and score meters fill on mount (~700ms). Job cards use short hover transitions only. All motion gated behind `prefers-reduced-motion`.

## Surfaces

Canvas layers two very low-opacity radial washes (ember top-left, moss bottom-right) over ink plus a faint dotted grid, so the page has depth without glass or blob decoration.
