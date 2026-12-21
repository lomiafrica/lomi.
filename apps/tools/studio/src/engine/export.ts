/** Browser download helpers: SVG, PNG rasterization, copy to clipboard. */

export const PNG_SIZES = [
  { size: 1024, label: "1024 · App Store / iOS" },
  { size: 512, label: "512 · macOS" },
  { size: 180, label: "180 · iOS @3x" },
  { size: 32, label: "32 · favicon" },
] as const;

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSvg(svg: string, filename: string): void {
  downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), filename);
}

function svgSize(svg: string): { width: number; height: number } {
  const w = Number(svg.match(/\bwidth="([\d.]+)"/)?.[1] ?? 1024);
  const h = Number(svg.match(/\bheight="([\d.]+)"/)?.[1] ?? 1024);
  return { width: w, height: h };
}

/** Rasterize an SVG string to a PNG blob. `width` is the output width; height keeps the aspect ratio. */
export async function svgToPngBlob(svg: string, width: number): Promise<Blob> {
  const { width: sw, height: sh } = svgSize(svg);
  const height = Math.max(1, Math.round((sh / sw) * width));
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.decoding = "sync";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not load SVG for rasterization"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not available");
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG encoding failed"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadPng(svg: string, width: number, filename: string): Promise<void> {
  downloadBlob(await svgToPngBlob(svg, width), filename);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}
