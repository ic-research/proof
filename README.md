# I/C Proof

**I/C Proof** is a single-page web app from [I/C Research](https://github.com/ic-research) for typesetting a LaTeX or AsciiMath expression and exporting a compact figure image. It is built for long-form writing workflows (especially Medium): a white card, predictable width, and a one-step **Copy PNG** path so a formula pastes at a sensible size in the column.

Repository: [github.com/ic-research/proof](https://github.com/ic-research/proof)

## What it does

- Renders **TeX** and **AsciiMath** with [MathJax 4](https://www.mathjax.org/) (display or inline).
- Live preview with crop marks, padding, ink colour, and background (white, transparent, ink, or custom).
- **Essay** frame: fixed canvas width, formula centred; **Tight** frame: crops to the math bounding box.
- **Copy PNG** to the clipboard (with automatic download if the browser blocks clipboard access).
- **Download** as PNG, JPG, WEBP, GIF, SVG, or PDF.
- Snippet groups and example formulas; up to four **recent** proofs in `localStorage` (`ic-proof.recent`).

The UI follows the I/C Research brand (ink, cream, paper, amber accent). A record of the pre-brand layout lives in [design-guidelines.md](design-guidelines.md).

## Requirements

- **Node.js** 20 or later (LTS recommended).
- **npm** 10+ (ships with current Node installers).

MathJax runs in the browser for preview; server rendering uses the same stack via `/api/render` where needed (see `lib/mathjax-server.ts`).

## Setup

Clone the repo and install dependencies:

```bash
git clone https://github.com/ic-research/proof.git
cd proof
npm install
```

### Development

```bash
npm run dev
```

Open the URL printed in the terminal (default [http://localhost:3000](http://localhost:3000)).

### Production build

```bash
npm run build
npm start
```

`npm start` serves the production build on port **3000** unless you set `PORT`.

### Lint

```bash
npm run lint
```

## Using the app

1. Enter a formula in the source editor (TeX or AsciiMath).
2. Adjust **frame**, **width**, **type size**, **padding**, **ink**, and **background** in the settings panel.
3. Use **Copy PNG** to paste into your editor, or pick a format and **Download**.

| Action | Shortcut |
|--------|----------|
| Copy PNG | ⌘ Enter (macOS) or Ctrl Enter (Windows/Linux) |
| Insert spaces in source | Tab |

### Essay width presets

These values are the **pixel width of the exported file** (not a CSS preview scale):

| Preset | Width (px) |
|--------|------------|
| Small | 420 |
| Medium | 640 (default) |
| Large | 880 |

Medium is tuned so a pasted PNG sits near Medium’s in-column width. **Small** and **Medium** stay inside a typical post column; **Large** is still shorter than full bleed.

### Export formats

| Format | Notes |
|--------|--------|
| PNG | Best for Medium and most editors; supports transparency when background is **Clear**. |
| JPG / GIF | Flatten onto the chosen background (no transparency). |
| WEBP | Raster, same pipeline as PNG/JPG. |
| SVG | Vector output from the composed figure. |
| PDF | Single-page export at 300 DPI via `pdf-lib`. |

Downloaded files use the prefix `ic-proof-<slug>.<ext>`.

## Project layout

```
app/           Next.js App Router: layout, page, press UI, /api/render
lib/           MathJax client/server helpers, figure composition, export, snippets
public/        Static assets
design-guidelines.md   Visual system notes (historical + brand pass)
```

Stack: **Next.js 16**, **React 19**, **TypeScript**, **MathJax**, **pdf-lib**, **gifenc**.

## License and use

The package is marked `"private": true` in `package.json`. If you deploy or fork it, align naming and attribution with the I/C Research brand kit in the [ops](https://github.com/ic-research/ops) repository (`brand/`).