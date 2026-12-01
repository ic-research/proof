"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { composeFigure, measureSvg, type Figure, type Frame } from "@/lib/figure";
import {
  copyPng,
  downloadBlob,
  exportFormats,
  figureToBlob,
  formatNeedsGround,
  type ExportFormat,
} from "@/lib/export";
import { renderMath } from "@/lib/mathjax";
import {
  asciiExamples,
  fileSlug,
  insertSnippet,
  snippetGroups,
  texExamples,
  unwrapSource,
  type Dialect,
} from "@/lib/snippets";

type Ground = "clear" | "white" | "ink" | "custom";

type Recent = {
  source: string;
  dialect: Dialect;
  display: boolean;
};

const HISTORY_KEY = "ic-proof.recent";

const inkPresets = [
  { id: "#15201f", label: "Ink" },
  { id: "#93580f", label: "Amber" },
  { id: "#305484", label: "Research" },
];

const grounds: { id: Ground; label: string }[] = [
  { id: "white", label: "White" },
  { id: "clear", label: "Clear" },
  { id: "ink", label: "Ink" },
  { id: "custom", label: "Custom" },
];

function hexColor(value: string, fallback: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value.toLowerCase() : fallback;
}

function resolveGround(ground: Ground, ink: string, custom: string) {
  if (ground === "clear") return null;
  if (ground === "white") return "#ffffff";
  if (ground === "ink") return ink;
  return hexColor(custom, "#f7f6f1");
}

function readRecent(): Recent[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as Recent[];
    return Array.isArray(parsed) ? parsed.slice(0, 4) : [];
  } catch {
    return [];
  }
}

export function Press() {
  const sourceRef = useRef<HTMLTextAreaElement>(null);
  const [source, setSource] = useState(String.raw`\int_{-\infty}^{\infty} e^{-x^{2}}\,dx = \sqrt{\pi}`);
  const [dialect, setDialect] = useState<Dialect>("tex");
  const [display, setDisplay] = useState(true);
  const [frame, setFrame] = useState<Frame>("essay");
  const [canvasWidth, setCanvasWidth] = useState(640);
  const [typeSize, setTypeSize] = useState(48);
  const [padding, setPadding] = useState(28);
  const [ink, setInk] = useState("#15201f");
  const [ground, setGround] = useState<Ground>("white");
  const [customGround, setCustomGround] = useState("#f7f6f1");
  const [format, setFormat] = useState<ExportFormat>("png");
  const [group, setGroup] = useState(snippetGroups[0].id);
  const [figure, setFigure] = useState<Figure | null>(null);
  const [fault, setFault] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [engine, setEngine] = useState<"loading" | "ready" | "failed">("loading");
  const [busy, setBusy] = useState<"copy" | "download" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [exampleKey, setExampleKey] = useState(0);

  const background = resolveGround(ground, ink, customGround);
  const sameColor = Boolean(background && background.toLowerCase() === ink.toLowerCase());
  const examples = dialect === "tex" ? texExamples : asciiExamples;
  const activeGroup = snippetGroups.find((item) => item.id === group) ?? snippetGroups[0];
  const formatMeta = exportFormats.find((item) => item.id === format) ?? exportFormats[0];

  useEffect(() => {
    // localStorage is read after mount so the server render stays an empty list.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate the saved proofs
    setRecent(readRecent());
  }, []);

  useEffect(() => {
    let cancel = false;
    let cancelRender = () => {};
    const timer = window.setTimeout(() => {
      const clean = unwrapSource(source, dialect);
      if (!clean) {
        setFigure(null);
        setFault(null);
        setWarning(null);
        setEngine("ready");
        return;
      }
      const controller = new AbortController();
      cancelRender = () => controller.abort();
      renderMath(clean, dialect, display, controller.signal)
        .then((rendered) => {
          if (cancel) return;
          setEngine("ready");
          if (rendered.error) {
            setFault(rendered.error);
            setWarning(null);
            return;
          }
          const math = measureSvg(rendered.svg, typeSize);
          if (math.width < 1 || math.height < 1) {
            setFigure(null);
            setFault("The formula produced an empty figure.");
            return;
          }
          setFigure(
            composeFigure(rendered.svg, {
              frame,
              canvasWidth,
              typeSize,
              padding,
              sharpness: 1,
              ink,
              background,
            }, math),
          );
          setFault(null);
          setWarning(rendered.warning);
        })
        .catch((error: unknown) => {
          if (cancel || (error instanceof DOMException && error.name === "AbortError")) return;
          setEngine("failed");
          setFigure(null);
          setFault(error instanceof Error ? error.message : "The typesetter failed.");
        });
    }, 70);
    return () => {
      cancel = true;
      cancelRender();
      window.clearTimeout(timer);
    };
  }, [source, dialect, display, frame, canvasWidth, typeSize, padding, ink, background]);

  function remember() {
    const next: Recent = { source, dialect, display };
    const stored = [next, ...readRecent().filter((item) => item.source !== source || item.dialect !== dialect)].slice(0, 4);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(stored));
    setRecent(stored);
  }

  async function currentFigure() {
    const clean = unwrapSource(source, dialect);
    if (!clean) throw new Error("Write a formula first.");
    const rendered = await renderMath(clean, dialect, display);
    if (rendered.error) throw new Error(rendered.error);
    const math = measureSvg(rendered.svg, typeSize);
    return composeFigure(rendered.svg, {
      frame,
      canvasWidth,
      typeSize,
      padding,
      sharpness: 1,
      ink,
      background,
    }, math);
  }

  async function onCopy() {
    setBusy("copy");
    setNotice(null);
    try {
      const built = figure ?? (await currentFigure());
      const blob = await figureToBlob(built.markup, built.fileWidth, built.fileHeight, "png", "I/C Proof figure", null);
      try {
        await copyPng(blob);
        setNotice("PNG copied. Paste it into Medium.");
      } catch {
        downloadBlob(blob, `ic-proof-${fileSlug(source)}.png`);
        setNotice("Clipboard was blocked, so the PNG downloaded instead.");
      }
      remember();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Copy failed.");
    } finally {
      setBusy(null);
    }
  }

  async function onDownload() {
    setBusy("download");
    setNotice(null);
    try {
      const built = figure ?? (await currentFigure());
      const title = `ic-proof-${fileSlug(source)}`;
      const flatten = formatNeedsGround(format) ? (background ?? "#ffffff") : null;
      const blob = await figureToBlob(built.markup, built.fileWidth, built.fileHeight, format, title, flatten);
      downloadBlob(blob, `${title}.${formatMeta.ext}`);
      setNotice(`Downloaded ${formatMeta.label}.`);
      remember();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Download failed.");
    } finally {
      setBusy(null);
    }
  }

  function onInsert(snippet: string) {
    const field = sourceRef.current;
    if (!field) return;
    const start = field.selectionStart ?? source.length;
    const end = field.selectionEnd ?? start;
    const { next, caret } = insertSnippet(source, start, end, snippet);
    setSource(next);
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(caret, caret);
    });
  }

  function onSourceKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Tab") {
      event.preventDefault();
      onInsert("  ");
      return;
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void onCopy();
    }
  }

  return (
    <div className="app">
      <header className="mast">
        <div className="brand">
          <h1>I/C Proof</h1>
          <p>Tex to image, sized for a post.</p>
        </div>
        <div className="actions">
          <button className="btn primary" type="button" onClick={() => void onCopy()} disabled={!figure || Boolean(fault) || busy !== null}>
            {busy === "copy" ? "Copying…" : "Copy PNG"}
          </button>
          <button className="btn" type="button" onClick={() => void onDownload()} disabled={!figure || Boolean(fault) || busy !== null}>
            {busy === "download" ? "Rendering…" : `Download ${formatMeta.label}`}
          </button>
        </div>
      </header>
      <div className="bench">
        <main className="work">
          <section className="stage" aria-label="Figure">
            <div className={background ? "flat" : "flat clear"}>
              <span className="mark tl" />
              <span className="mark tr" />
              <span className="mark bl" />
              <span className="mark br" />
              {figure ? (
                <div
                  className="sheet"
                  aria-label={unwrapSource(source, dialect)}
                  dangerouslySetInnerHTML={{ __html: figure.markup }}
                />
              ) : (
                <div className="placeholder">
                  {engine === "loading"
                    ? "Loading the typesetter…"
                    : fault
                      ? "The formula needs a fix before it can be exported."
                      : "The figure sets here."}
                </div>
              )}
            </div>
            <p className="measure">
              {figure
                ? `${figure.fileWidth.toLocaleString()} × ${figure.fileHeight.toLocaleString()} px`
                : "No file yet"}
              {figure?.fitted ? <span>Type size was reduced so the formula fits this width.</span> : null}
              {notice ? <span>{notice}</span> : null}
            </p>
          </section>
          <section className="galley">
            <div className="galley-bar">
              <div className="segment" role="group" aria-label="Notation">
                <button type="button" aria-pressed={dialect === "tex"} onClick={() => setDialect("tex")}>
                  TeX
                </button>
                <button type="button" aria-pressed={dialect === "ascii"} onClick={() => setDialect("ascii")}>
                  AsciiMath
                </button>
              </div>
              <div className="segment" role="group" aria-label="Style">
                <button type="button" aria-pressed={display} onClick={() => setDisplay(true)}>
                  Display
                </button>
                <button type="button" aria-pressed={!display} onClick={() => setDisplay(false)}>
                  Inline
                </button>
              </div>
              <label className="example-pick">
                Example
                <select
                  key={`${dialect}-${exampleKey}`}
                  defaultValue=""
                  aria-label="Load an example"
                  onChange={(event) => {
                    const found = examples.find((item) => item.id === event.target.value);
                    if (found) setSource(found.source);
                    setExampleKey((value) => value + 1);
                  }}
                >
                  <option value="">Choose</option>
                  {examples.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="text-btn"
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(source);
                  setNotice("Source copied.");
                }}
              >
                Copy source
              </button>
            </div>
            <label className="sr" htmlFor="source">
              Formula source
            </label>
            <div className="source-box">
              <textarea
                id="source"
                ref={sourceRef}
                className="source"
                value={source}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                placeholder={dialect === "tex" ? String.raw`\sum_{m=1}^{M} x_m` : "sum_(m=1)^M x_m"}
                onChange={(event) => setSource(event.target.value)}
                onKeyDown={onSourceKeyDown}
              />
            </div>
            <p className="fault-slot" role={fault ? "alert" : "status"}>
              {fault || warning || ""}
            </p>
            <div className="inserts">
              {dialect === "tex" ? (
                <div className="symbols">
                  <div className="groups" role="tablist" aria-label="Symbol groups">
                    {snippetGroups.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={item.id === activeGroup.id}
                        onClick={() => setGroup(item.id)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <div className="chips">
                    {activeGroup.items.map((item) => (
                      <button key={item.label} className="chip" type="button" onClick={() => onInsert(item.insert)}>
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="ascii-hint">
                  AsciiMath reads forms like <code>sum_(m=1)^M x_m</code> and <code>int_0^1 x^2 dx</code>.
                </p>
              )}
            </div>
          </section>
        </main>
        <aside className="ticket">
          <h2>Figure</h2>
          <p className="lead">The pasted image stays near the width you pick.</p>
          <div className="spec">
            <span className="spec-label">Frame</span>
            <div className="choice-row" role="group" aria-label="Frame">
              <button type="button" className="choice" aria-pressed={frame === "essay"} onClick={() => setFrame("essay")}>
                Essay width
              </button>
              <button type="button" className="choice" aria-pressed={frame === "tight"} onClick={() => setFrame("tight")}>
                Tight crop
              </button>
            </div>
            <p className="hint">
              {frame === "essay"
                ? "The formula is centered on a card of the width below."
                : "The file hugs the formula, and never wider than the width below."}
            </p>
          </div>
          <div className="spec">
            <label className="spec-label" htmlFor="canvas-width">
              Image width
            </label>
            <input
              id="canvas-width"
              type="number"
              min={280}
              max={960}
              step={10}
              value={canvasWidth}
              onChange={(event) => setCanvasWidth(clamp(Number(event.target.value), 280, 960, canvasWidth))}
            />
            <div className="preset-row">
              {[
                ["Small", 420],
                ["Medium", 640],
                ["Large", 880],
              ].map(([label, value]) => (
                <button
                  key={label}
                  type="button"
                  className="preset"
                  aria-pressed={canvasWidth === value}
                  onClick={() => setCanvasWidth(Number(value))}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="hint">Small and Medium stay compact in a Medium post. Large is still short of full column.</p>
          </div>
          <div className="spec">
            <label className="spec-label" htmlFor="type-size">
              Type size · {typeSize}px
            </label>
            <input
              id="type-size"
              type="range"
              min={18}
              max={96}
              value={typeSize}
              onChange={(event) => setTypeSize(Number(event.target.value))}
            />
          </div>
          <div className="spec">
            <label className="spec-label" htmlFor="padding">
              Padding · {padding}px
            </label>
            <input
              id="padding"
              type="range"
              min={0}
              max={160}
              value={padding}
              onChange={(event) => setPadding(Number(event.target.value))}
            />
          </div>
          <div className="spec">
            <span className="spec-label">Ink</span>
            <div className="color-row">
              <input aria-label="Ink color" type="color" value={ink} onChange={(event) => setInk(hexColor(event.target.value, ink))} />
              <div className="preset-row">
                {inkPresets.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="preset"
                    aria-pressed={ink === item.id}
                    onClick={() => setInk(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="spec">
            <span className="spec-label">Ground</span>
            <div className="choice-row" role="group" aria-label="Ground">
              {grounds.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="choice"
                  aria-pressed={ground === item.id}
                  onClick={() => setGround(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {ground === "custom" ? (
              <input
                aria-label="Custom ground color"
                type="color"
                value={hexColor(customGround, "#f4efe6")}
                onChange={(event) => setCustomGround(hexColor(event.target.value, customGround))}
              />
            ) : null}
            {formatNeedsGround(format) && ground === "clear" ? (
              <p className="hint">JPG and GIF cannot be clear, so this file uses white.</p>
            ) : null}
            {sameColor ? <p className="hint">Ink and ground are the same color, so the formula will disappear.</p> : null}
          </div>
          <div className="spec">
            <span className="spec-label">File</span>
            <div className="format-grid" role="group" aria-label="File format">
              {exportFormats.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="choice"
                  aria-pressed={format === item.id}
                  onClick={() => setFormat(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="hint">PNG is the one to paste into Medium. SVG keeps the vectors. PDF is a 300ppi page of the same figure.</p>
          </div>
          {recent.length > 0 ? (
            <div className="spec">
              <span className="spec-label">Recent</span>
              <div className="recent">
                {recent.map((item) => (
                  <RecentProof
                    key={`${item.dialect}:${item.source}`}
                    item={item}
                    onPick={() => {
                      setDialect(item.dialect);
                      setDisplay(item.display);
                      setSource(item.source);
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}
          <p className="engine">TeX covers the commands KaTeX accepts. MathJax draws the outlines. ⌘ Enter copies a PNG.</p>
        </aside>
      </div>
    </div>
  );
}

function RecentProof({ item, onPick }: { item: Recent; onPick: () => void }) {
  const [markup, setMarkup] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const clean = unwrapSource(item.source, item.dialect);
    renderMath(clean, item.dialect, item.display, controller.signal)
      .then((rendered) => {
        if (!rendered.error) setMarkup(rendered.svg.outerHTML);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [item.source, item.dialect, item.display]);

  return (
    <button type="button" className="recent-proof" title={item.source.replace(/\s+/g, " ")} onClick={onPick}>
      {markup ? (
        <span className="recent-math" dangerouslySetInnerHTML={{ __html: markup }} />
      ) : (
        <span className="recent-fallback">{item.source.replace(/\s+/g, " ")}</span>
      )}
    </button>
  );
}

function clamp(value: number, min: number, max: number, fallback: number) {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}
