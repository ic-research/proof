import MathJax from "mathjax";

type Dialect = "tex" | "ascii";

type Typesetter = {
  init: (config: unknown) => Promise<unknown>;
  tex2svgPromise: (source: string, options?: { display?: boolean }) => Promise<unknown>;
  asciimath2svgPromise: (source: string, options?: { display?: boolean }) => Promise<unknown>;
  startup: { adaptor: { serializeXML: (node: unknown) => string } };
};

const typesetter = MathJax as Typesetter;
let ready: Promise<void> | null = null;

function start() {
  if (!ready) {
    ready = typesetter
      .init({
        loader: { load: ["input/tex", "output/svg", "input/asciimath"] },
        svg: { fontCache: "none" },
      })
      .then(() => undefined)
      .catch((error) => {
        ready = null;
        throw error;
      });
  }
  return ready;
}

export async function renderOnServer(source: string, dialect: Dialect, display: boolean) {
  await start();
  const node =
    dialect === "ascii"
      ? await typesetter.asciimath2svgPromise(source, { display })
      : await typesetter.tex2svgPromise(source, { display });
  const xml = typesetter.startup.adaptor.serializeXML(node);
  const svg = xml.match(/<svg[\s\S]*<\/svg>/)?.[0];
  if (!svg) throw new Error("The typesetter returned no figure.");
  const error = xml.match(/data-mjx-error="([^"]*)"/)?.[1]?.replaceAll("&quot;", '"') ?? null;
  const unknown = xml.match(/data-mml-node="mtext"[^>]*fill="red"[^>]*data-latex="(\\[^"]+)"/);
  return {
    svg,
    error,
    warning: unknown ? `Unknown command ${unknown[1]}. It is drawn in red.` : null,
  };
}
