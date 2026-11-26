import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { PDFDocument } from "pdf-lib";

export type ExportFormat = "png" | "jpeg" | "webp" | "gif" | "svg" | "pdf";

export const exportFormats: { id: ExportFormat; label: string; ext: string }[] = [
  { id: "png", label: "PNG", ext: "png" },
  { id: "jpeg", label: "JPG", ext: "jpg" },
  { id: "webp", label: "WEBP", ext: "webp" },
  { id: "gif", label: "GIF", ext: "gif" },
  { id: "svg", label: "SVG", ext: "svg" },
  { id: "pdf", label: "PDF", ext: "pdf" },
];

export function formatNeedsGround(format: ExportFormat) {
  return format === "jpeg" || format === "gif";
}

function blobFromBytes(bytes: Uint8Array, type: string) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type });
}

export function rasterize(markup: string, width: number, height: number, flatten: string | null = null) {
  return new Promise<HTMLCanvasElement>((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }));
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas is unavailable in this browser."));
        return;
      }
      if (flatten) {
        context.fillStyle = flatten;
        context.fillRect(0, 0, width, height);
      }
      context.drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("The browser could not draw this figure."));
    };
    image.src = url;
  });
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error("The image encoder returned nothing."));
      else resolve(blob);
    }, type, quality);
  });
}

function canvasToGif(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable in this browser.");
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const rgba = new Uint8Array(image.data);
  const palette = quantize(rgba, 256);
  const index = applyPalette(rgba, palette);
  const gif = GIFEncoder();
  gif.writeFrame(index, canvas.width, canvas.height, { palette, delay: 0 });
  gif.finish();
  return blobFromBytes(gif.bytes(), "image/gif");
}

async function canvasToPdf(canvas: HTMLCanvasElement, title: string) {
  const png = await canvasBlob(canvas, "image/png");
  const pdf = await PDFDocument.create();
  pdf.setCreator("I/C Proof");
  pdf.setTitle(title);
  const embedded = await pdf.embedPng(await png.arrayBuffer());
  const widthPt = (canvas.width / 300) * 72;
  const heightPt = (canvas.height / 300) * 72;
  const page = pdf.addPage([widthPt, heightPt]);
  page.drawImage(embedded, { x: 0, y: 0, width: widthPt, height: heightPt });
  return blobFromBytes(await pdf.save(), "application/pdf");
}

export async function figureToBlob(
  markup: string,
  width: number,
  height: number,
  format: ExportFormat,
  title: string,
  flatten: string | null = null,
) {
  if (format === "svg") {
    return new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
  }
  const canvas = await rasterize(markup, width, height, formatNeedsGround(format) ? flatten : null);
  if (format === "png") return canvasBlob(canvas, "image/png");
  if (format === "jpeg") return canvasBlob(canvas, "image/jpeg", 0.95);
  if (format === "webp") return canvasBlob(canvas, "image/webp", 0.95);
  if (format === "gif") return canvasToGif(canvas);
  return canvasToPdf(canvas, title);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export async function copyPng(blob: Blob) {
  if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
    throw new Error("This browser cannot copy images.");
  }
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
}
