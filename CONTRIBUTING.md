# Contributing

## Setup

Use Node.js 20 or later and npm 10 or later.

```bash
git clone https://github.com/ic-research/proof.git
cd proof
npm install
npm run dev
```

Open the URL printed in the terminal. That is [http://localhost:3000](http://localhost:3000) unless the port is taken.

Before you open a pull request, run the same checks the workflow runs:

```bash
npm run lint
npm run build
```

## Design

Keep the type and colors already set in `app/layout.tsx` and `app/globals.css`.

| Role | Face | Weight |
| --- | --- | --- |
| Headings | Sora | 500, tracking about -0.035em |
| Body and buttons | Manrope | 400 for body, 600 for buttons and other small UI text |
| Labels, formula source, size readout | Martian Mono | 400 |

The page is paper, panels are cream, and text is ink. Amber is the only accent: the crop marks, the caret, and the focus ring. Primary buttons stay ink with cream type.

`design-guidelines.md` records the screen from before this palette. New UI follows the tokens in the stylesheet.

## Pull requests

Say what changed and how you checked it. For a rendering or export change, include the formula source and a screenshot of the figure.
