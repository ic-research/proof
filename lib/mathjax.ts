export type Dialect = "tex" | "ascii";

export type RenderedMath = {
  svg: SVGSVGElement;
  error: string | null;
  warning: string | null;
};

export async function renderMath(
  source: string,
  dialect: Dialect,
  display: boolean,
  signal?: AbortSignal,
): Promise<RenderedMath> {
  const response = await fetch("/api/render", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ source, dialect, display }),
    signal,
  });
  const payload = (await response.json()) as {
    svg?: string;
    error?: string | null;
    warning?: string | null;
  };
  if (!response.ok) {
    throw new Error(payload.error || "The typesetter failed.");
  }
  const parsed = new DOMParser().parseFromString(payload.svg ?? "", "image/svg+xml");
  const svg = parsed.querySelector("svg");
  if (!svg) throw new Error("The typesetter returned no figure.");
  return {
    svg: document.importNode(svg, true),
    error: payload.error ?? null,
    warning: payload.warning ?? null,
  };
}
