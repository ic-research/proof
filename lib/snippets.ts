export type Dialect = "tex" | "ascii";

export type Snippet = {
  label: string;
  insert: string;
};

export type SnippetGroup = {
  id: string;
  label: string;
  items: Snippet[];
};

export type Example = {
  id: string;
  label: string;
  source: string;
};

export const texExamples: Example[] = [
  {
    id: "gaussian",
    label: "Gaussian",
    source: String.raw`\int_{-\infty}^{\infty} e^{-x^{2}}\,dx = \sqrt{\pi}`,
  },
  {
    id: "sum",
    label: "Sum",
    source: String.raw`\sum_{m=1}^{M} x_m`,
  },
  {
    id: "limit",
    label: "Limit",
    source: String.raw`\lim_{n \to \infty} \left(1 + \frac{1}{n}\right)^{n} = e`,
  },
  {
    id: "quadratic",
    label: "Quadratic",
    source: String.raw`x = \frac{-b \pm \sqrt{b^{2} - 4ac}}{2a}`,
  },
  {
    id: "matrix",
    label: "Matrix",
    source: String.raw`\begin{pmatrix} a & b \\ c & d \end{pmatrix}`,
  },
  {
    id: "cases",
    label: "Cases",
    source: String.raw`f(x) = \begin{cases} x^{2} & x \ge 0 \\ -x & x < 0 \end{cases}`,
  },
  {
    id: "align",
    label: "Align",
    source: String.raw`\begin{aligned} (a+b)^{2} &= a^{2} + 2ab + b^{2} \\ &= a^{2} + b^{2} + 2ab \end{aligned}`,
  },
];

export const asciiExamples: Example[] = [
  {
    id: "gaussian",
    label: "Gaussian",
    source: "int_(-oo)^oo e^(-x^2) dx = sqrt(pi)",
  },
  {
    id: "sum",
    label: "Sum",
    source: "sum_(m=1)^M x_m",
  },
  {
    id: "quadratic",
    label: "Quadratic",
    source: "x = (-b +- sqrt(b^2 - 4ac))/(2a)",
  },
];

export const snippetGroups: SnippetGroup[] = [
  {
    id: "operators",
    label: "Operators",
    items: [
      { label: "frac", insert: "\\frac{|}{}" },
      { label: "sqrt", insert: "\\sqrt{|}" },
      { label: "sum", insert: "\\sum_{|}^{}" },
      { label: "prod", insert: "\\prod_{|}^{}" },
      { label: "int", insert: "\\int_{|}^{}" },
      { label: "partial", insert: "\\partial" },
      { label: "nabla", insert: "\\nabla" },
      { label: "infty", insert: "\\infty" },
      { label: "cdot", insert: "\\cdot " },
      { label: "times", insert: "\\times " },
    ],
  },
  {
    id: "relations",
    label: "Relations",
    items: [
      { label: "leq", insert: "\\leq " },
      { label: "geq", insert: "\\geq " },
      { label: "neq", insert: "\\neq " },
      { label: "approx", insert: "\\approx " },
      { label: "equiv", insert: "\\equiv " },
      { label: "sim", insert: "\\sim " },
      { label: "propto", insert: "\\propto " },
      { label: "in", insert: "\\in " },
      { label: "subset", insert: "\\subset " },
    ],
  },
  {
    id: "arrows",
    label: "Arrows",
    items: [
      { label: "to", insert: "\\to " },
      { label: "rightarrow", insert: "\\rightarrow " },
      { label: "Rightarrow", insert: "\\Rightarrow " },
      { label: "mapsto", insert: "\\mapsto " },
      { label: "leftrightarrow", insert: "\\leftrightarrow " },
      { label: "implies", insert: "\\implies " },
    ],
  },
  {
    id: "greek",
    label: "Greek",
    items: [
      { label: "alpha", insert: "\\alpha" },
      { label: "beta", insert: "\\beta" },
      { label: "gamma", insert: "\\gamma" },
      { label: "delta", insert: "\\delta" },
      { label: "epsilon", insert: "\\epsilon" },
      { label: "theta", insert: "\\theta" },
      { label: "lambda", insert: "\\lambda" },
      { label: "mu", insert: "\\mu" },
      { label: "pi", insert: "\\pi" },
      { label: "sigma", insert: "\\sigma" },
      { label: "phi", insert: "\\phi" },
      { label: "omega", insert: "\\omega" },
    ],
  },
  {
    id: "structures",
    label: "Structures",
    items: [
      { label: "pmatrix", insert: "\\begin{pmatrix} | &  \\\\  &  \\end{pmatrix}" },
      { label: "bmatrix", insert: "\\begin{bmatrix} | &  \\\\  &  \\end{bmatrix}" },
      { label: "cases", insert: "\\begin{cases} | &  \\\\  &  \\end{cases}" },
      { label: "aligned", insert: "\\begin{aligned} | &=  \\\\  &=  \\end{aligned}" },
      { label: "mathbb", insert: "\\mathbb{|}" },
      { label: "mathbf", insert: "\\mathbf{|}" },
      { label: "text", insert: "\\text{|}" },
    ],
  },
];

export function unwrapSource(source: string, dialect: Dialect) {
  let text = source.trim();
  if (!text || dialect !== "tex") return text;
  if (text.startsWith("$$") && text.endsWith("$$") && text.length > 4) {
    text = text.slice(2, -2).trim();
  } else if (text.startsWith("\\[") && text.endsWith("\\]") && text.length > 4) {
    text = text.slice(2, -2).trim();
  } else if (text.startsWith("\\(") && text.endsWith("\\)") && text.length > 4) {
    text = text.slice(2, -2).trim();
  } else if (text.startsWith("$") && text.endsWith("$") && text.length > 2) {
    text = text.slice(1, -1).trim();
  }
  return text;
}

export function fileSlug(source: string) {
  const words = source
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 1)
    .slice(0, 4)
    .join("-");
  return words || "figure";
}

export function insertSnippet(value: string, start: number, end: number, snippet: string) {
  const cursor = snippet.indexOf("|");
  const body = cursor === -1 ? snippet : snippet.slice(0, cursor) + snippet.slice(cursor + 1);
  const next = value.slice(0, start) + body + value.slice(end);
  const caret = start + (cursor === -1 ? body.length : cursor);
  return { next, caret };
}
