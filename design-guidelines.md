# I/C Proof visual system

Recorded from the app before the I/C Research brand pass. This is the system that was on screen, not the lab brand.

---

## Medium

- A daylight screen tool. Flat colour, no texture, no photography.
- One soft drop shadow under the figure sheet: `0 18px 36px rgba(20, 40, 54, 0.14)`.
- Crop marks sit just outside the sheet, like a printer’s flat.

## Format

- Full-viewport app. Desktop locks to `100vh` and does not scroll the page.
- Two columns: the work (figure, then source) and a 300px ticket on the right.
- Below 860px the ticket stacks under the work. Side padding becomes 16px.
- The figure stage shrinks. The source panel keeps a fixed height, including a 108px insert strip, so TeX and AsciiMath do not change the panel.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| field | `#f4f8fa` | Page, mast, source panel, ticket |
| well | `#d5e0e8` | Figure stage |
| ink | `#14222c` | Text, headings |
| ink-soft | `#243e4c` | Secondary text, hints |
| line | `#c5d4de` | Hairline rules |
| line-strong | `#8aa0ad` | Control borders, scrollbar thumb |
| sheet | `#ffffff` | Figure ground, inputs, chips |
| accent | `#0e6b50` | Primary button, selected controls, focus, caret |
| accent-deep | `#0b5842` | Hover on the primary, text links |
| accent-ink | `#f3fbf7` | Text on the accent fill |
| mark | `#b8431f` | Crop marks only |
| checker | `#c9d6df` | Transparent-ground checker |
| checker-base | `#e7eef3` | Checker ground |
| danger | `#8d2e14` | Formula errors |
| selection | `#b7ddd2` on ink | Text selection |

## Type

| Role | Face | Size | Weight | Tracking |
| --- | --- | --- | --- | --- |
| Wordmark | Familjen Grotesk | 1.35rem | 700 | -0.03em |
| Ticket heading | Familjen Grotesk | 1.15rem | 700 | -0.03em |
| Body | Familjen Grotesk | 16px | 400 | — |
| Body line-height | — | — | — | 1.45 |
| UI controls | Familjen Grotesk | 0.82–0.92rem | 600–650 | -0.01em |
| Spec labels | Familjen Grotesk | 0.84rem | 700 | — |
| Source | Martian Mono | 15px | 400 | line-height 1.55 |
| Chips | Martian Mono | 12px | 400 | — |
| File size | Familjen Grotesk, tabular nums | 0.95rem | 650 | -0.01em |

## Spacing

- Mast padding: 16px 28px. Actions gap 8px.
- Stage padding: 28px 28px 16px. Gap under the figure: 18px.
- Galley padding: 16px 28px 18px. Bar gap 16px, margin under the bar 10px.
- Ticket padding: 22px 22px 32px.
- Spec rows: 14px vertical padding, separated by a 1px rule.
- Control height: 40px for the main actions, 32px for segments, presets, and inputs.
- Source box padding: 10px 12px. Textarea height 96px, minimum 72px.
- Error slot: minimum 2.6em, margin 8px 2px 0.
- Insert strip: fixed 108px. Chip gap 6px. Group gap 14px.
- Recent rows: 44px tall, 6px apart, 4px 8px padding.
- Radius: 4px on buttons and fields, 2px on chips.
- Focus: 2px accent outline, 2px offset. Source focus adds a 3px green halo.

## Components

- Primary action is a solid green button. The second action is a transparent button with a strong border.
- Selected choices share the green fill and pale text.
- The figure is a white sheet on the blue-grey well, with four corner crop marks.
- A clear ground replaces the sheet fill with a checker.
- The source is a white box with a blue-grey border. Errors occupy a reserved line and do not move the panel.
