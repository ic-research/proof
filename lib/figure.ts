export type Frame = "essay" | "tight";

export type FigureSpec = {
  frame: Frame;
  canvasWidth: number;
  typeSize: number;
  padding: number;
  sharpness: number;
  ink: string;
  background: string | null;
};

export type Figure = {
  markup: string;
  fileWidth: number;
  fileHeight: number;
  fitted: boolean;
};

const MAX_EDGE = 8192;

export function measureSvg(svg: SVGSVGElement, typeSize: number) {
  const host = document.createElement("div");
  host.style.cssText = `position:absolute;left:-10000px;top:0;font-size:${typeSize}px;line-height:0;`;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.style.verticalAlign = "top";
  clone.style.fontSize = `${typeSize}px`;
  host.appendChild(clone);
  document.body.appendChild(host);
  const rect = clone.getBoundingClientRect();
  host.remove();
  return { width: rect.width, height: rect.height };
}

function paintInk(svg: SVGSVGElement, ink: string) {
  svg.querySelectorAll("[fill='currentColor']").forEach((node) => {
    node.setAttribute("fill", ink);
  });
  svg.querySelectorAll("[stroke='currentColor']").forEach((node) => {
    node.setAttribute("stroke", ink);
  });
}

export function composeFigure(
  svg: SVGSVGElement,
  spec: FigureSpec,
  math: { width: number; height: number },
): Figure {
  const pad = Math.max(0, spec.padding);
  let fitted = false;
  let drawnW = math.width;
  let drawnH = math.height;
  let logicalW: number;
  let logicalH: number;
  let x: number;
  let y: number;

  if (spec.frame === "essay") {
    const inner = Math.max(48, spec.canvasWidth - pad * 2);
    let fit = 1;
    if (drawnW > inner && drawnW > 0) {
      fit = inner / drawnW;
      fitted = true;
    }
    drawnW *= fit;
    drawnH *= fit;
    logicalW = Math.max(1, spec.canvasWidth);
    logicalH = Math.max(1, drawnH + pad * 2);
    x = (logicalW - drawnW) / 2;
    y = pad;
  } else {
    const maxInner = Math.max(48, spec.canvasWidth - pad * 2);
    if (drawnW > maxInner && drawnW > 0) {
      const fit = maxInner / drawnW;
      drawnW *= fit;
      drawnH *= fit;
      fitted = true;
    }
    logicalW = Math.max(1, drawnW + pad * 2);
    logicalH = Math.max(1, drawnH + pad * 2);
    x = pad;
    y = pad;
  }

  let sharp = spec.sharpness;
  let fileW = Math.max(1, Math.round(logicalW * sharp));
  let fileH = Math.max(1, Math.round(logicalH * sharp));
  const edge = Math.max(fileW, fileH);
  if (edge > MAX_EDGE) {
    sharp *= MAX_EDGE / edge;
    fileW = Math.max(1, Math.round(logicalW * sharp));
    fileH = Math.max(1, Math.round(logicalH * sharp));
  }

  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("x", String(x * sharp));
  clone.setAttribute("y", String(y * sharp));
  clone.setAttribute("width", String(Math.max(1, drawnW * sharp)));
  clone.setAttribute("height", String(Math.max(1, drawnH * sharp)));
  clone.setAttribute("style", `color:${spec.ink}`);
  paintInk(clone, spec.ink);

  const background = spec.background
    ? `<rect width="${fileW}" height="${fileH}" fill="${spec.background}"/>`
    : "";
  const markup =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fileW}" height="${fileH}" viewBox="0 0 ${fileW} ${fileH}">` +
    background +
    clone.outerHTML +
    `</svg>`;

  return { markup, fileWidth: fileW, fileHeight: fileH, fitted };
}
