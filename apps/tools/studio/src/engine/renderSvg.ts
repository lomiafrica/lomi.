import { getArtwork } from "../brands";
import type { Artwork, Colors, Preset, SlotKey } from "../brands/types";

export type RenderOptions = {
  /** Output width in px. Height follows the artwork aspect ratio unless square is set. */
  size?: number;
  /** Force a square canvas (icons: keep; wordmarks: letterbox on the background). */
  square?: boolean;
  /** Padding as a fraction of the shorter canvas side, 0 to 0.45. */
  padding?: number;
  /** Extra scale applied to the artwork, 1 = fit. */
  scale?: number;
  /** Corner radius as a fraction of the shorter side (preview only; iOS masks icons itself). */
  cornerRadius?: number;
  /** Drop the background entirely (transparent PNG / inline SVG). */
  transparent?: boolean;
  /** false flattens gradient backgrounds to the background color. */
  gradient?: boolean;
  /** Unique prefix for ids, so several renders can share one page. */
  idPrefix?: string;
  /** Pretty-print with newlines. */
  pretty?: boolean;
};

export type RenderInput = {
  artwork: Artwork;
  colors: Colors;
  gradient?: boolean;
};

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function isHexColor(value: string): boolean {
  return HEX.test(value.trim());
}

export function normalizeHex(value: string): string {
  const v = value.trim();
  return v.startsWith("#") ? v.toUpperCase() : "#" + v.toUpperCase();
}

/** Resolve a preset plus optional overrides into the colors a render uses. */
export function colorsFor(artwork: Artwork, preset: Preset, overrides: Partial<Colors> = {}): Colors {
  const base: Colors = { ...preset.colors };
  for (const [k, v] of Object.entries(overrides)) {
    if (v != null) (base as Record<string, string>)[k] = v;
  }
  for (const slot of artwork.slots) {
    if (base[slot] == null && slot !== "accent" && slot !== "backgroundMid") {
      if (slot === "backgroundEnd") continue;
      throw new Error(artwork.id + " needs color " + slot);
    }
  }
  return base;
}

let counter = 0;
function nextPrefix(): string {
  counter += 1;
  return "s" + counter.toString(36);
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/** Split a full SVG document into its root attributes and inner markup. */
export function splitSvg(svg: string): { attrs: string; inner: string; viewBox: [number, number, number, number] } {
  const open = svg.match(/<svg\b([^>]*)>/);
  if (!open || open.index == null) throw new Error("Not an SVG document");
  const close = svg.lastIndexOf("</svg>");
  const inner = svg.slice(open.index + open[0].length, close).trim();
  const vb = open[1]!.match(/viewBox="([^"]+)"/);
  const parts = (vb ? vb[1]! : "0 0 1024 1024").trim().split(/[\s,]+/).map(Number);
  return {
    attrs: open[1]!,
    inner,
    viewBox: [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 1024, parts[3] ?? 1024],
  };
}

function prefixIds(markup: string, prefix: string): string {
  return markup
    .replace(/\bid="([^"]+)"/g, (_m, id: string) => 'id="' + prefix + id + '"')
    .replace(/url\(#([^)]+)\)/g, (_m, id: string) => "url(#" + prefix + id + ")")
    .replace(/(\b(?:xlink:)?href)="#([^"]+)"/g, (_m, attr: string, id: string) => attr + '="#' + prefix + id + '"');
}

function fillTokens(markup: string, artwork: Artwork, colors: Colors, gradient: boolean): string {
  const bg = colors.background;
  const end = colors.backgroundEnd ?? bg;
  const mid = colors.backgroundMid ?? mix(bg, end, 0.5);
  const values: Record<SlotKey, string> = {
    background: gradient ? bg : bg,
    backgroundMid: gradient ? mid : bg,
    backgroundEnd: gradient ? end : bg,
    mark: colors.mark,
    accent: colors.accent ?? colors.mark,
  };
  let out = markup.replace(/\{\{(\w+)\}\}/g, (_m, key: string) => {
    const v = values[key as SlotKey];
    if (v == null) throw new Error(artwork.id + ": unknown slot " + key);
    return escapeAttr(v);
  });
  if (!gradient) {
    // Flat background: point the background rect at a solid color instead of its gradient.
    out = out.replace(/(<rect\b[^>]*\bfill=")url\(#([^)"]*(?:sky|field|o|bg)[^)"]*)\)(")/g, (_m, a: string, _id: string, c: string) => a + escapeAttr(bg) + c);
  }
  return out;
}

export function mix(a: string, b: string, t: number): string {
  const pa = rgb(a);
  const pb = rgb(b);
  const c = pa.map((v, i) => Math.round(v + (pb[i]! - v) * t));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
}

function rgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function invertHex(hex: string): string {
  return "#" + rgb(hex).map((v) => (255 - v).toString(16).padStart(2, "0")).join("").toUpperCase();
}

type Piece = { inner: string; viewBox: [number, number, number, number] };

function pieceFor(artwork: Artwork, colors: Colors, gradient: boolean, prefix: string): Piece {
  const { inner, viewBox } = splitSvg(artwork.svg);
  return { inner: prefixIds(fillTokens(inner, artwork, colors, gradient), prefix), viewBox };
}

/** Bounding box of the drawn content, used to place wordmarks and lockups. */
function contentBox(artwork: Artwork): [number, number, number, number] {
  if (artwork.id === "lomi-wordmark") return [0, 0, 2421, 902];
  return splitSvg(artwork.svg).viewBox;
}

function fmt(n: number): string {
  return Number(n.toFixed(4)).toString();
}

/**
 * Render an artwork with colors into a clean, standalone SVG string.
 */
export function renderSvg(artwork: Artwork, colors: Colors, options: RenderOptions = {}): string {
  const gradient = options.gradient ?? colors.backgroundEnd != null;
  const prefix = (options.idPrefix ?? nextPrefix()) + "-";
  const square = options.square ?? artwork.kind !== "wordmark";
  const padding = Math.min(0.45, Math.max(0, options.padding ?? (artwork.kind === "wordmark" && !square ? 0.06 : 0)));
  const scale = options.scale ?? 1;

  let canvasW: number;
  let canvasH: number;
  let content: string;
  let contentW: number;
  let contentH: number;
  let bgFill: string;
  const defs: string[] = [];

  const useGradientBg = gradient && !artwork.fixedArt && colors.backgroundEnd != null && colors.backgroundEnd !== colors.background;

  if (artwork.lockup) {
    const icon = getArtwork(artwork.lockup.icon);
    const word = getArtwork(artwork.lockup.wordmark);
    const iconPiece = pieceFor(icon, colors, gradient, prefix + "i-");
    const wordPiece = pieceFor(word, { ...colors }, gradient, prefix + "w-");
    canvasH = 512;
    canvasW = 1600;
    const iconSize = 512;
    const [, , iw, ih] = iconPiece.viewBox;
    const wordBox = contentBox(word);
    const wordH = 250;
    const wordW = (wordBox[2] / wordBox[3]) * wordH;
    const gap = 70;
    const total = iconSize + gap + wordW;
    const x0 = (canvasW - total) / 2;
    // Icon artwork paints its own background; make it transparent inside a lockup.
    const iconInner = stripBackgroundRect(iconPiece.inner);
    content =
      '<g transform="translate(' + fmt(x0) + ' 0) scale(' + fmt(iconSize / iw) + " " + fmt(iconSize / ih) + ')">' + iconInner + "</g>" +
      '<g transform="translate(' + fmt(x0 + iconSize + gap) + " " + fmt((canvasH - wordH) / 2) + ") scale(" + fmt(wordW / wordBox[2]) + " " + fmt(wordH / wordBox[3]) + ')">' + wordPiece.inner + "</g>";
    contentW = canvasW;
    contentH = canvasH;
  } else {
    const piece = pieceFor(artwork, colors, gradient, prefix);
    const [, , vw, vh] = piece.viewBox;
    if (square) {
      canvasW = 1024;
      canvasH = 1024;
    } else {
      canvasH = 1024;
      canvasW = (vw / vh) * 1024;
    }
    content = piece.inner;
    contentW = vw;
    contentH = vh;
  }

  if (useGradientBg) {
    defs.push(
      '<linearGradient id="' + prefix + 'bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + escapeAttr(colors.background) + '"/><stop offset="1" stop-color="' + escapeAttr(colors.backgroundEnd!) + '"/></linearGradient>',
    );
    bgFill = "url(#" + prefix + "bg)";
  } else {
    bgFill = escapeAttr(colors.background);
  }

  // Fit content into the padded canvas, centered.
  const short = Math.min(canvasW, canvasH);
  const pad = padding * short;
  const availW = canvasW - pad * 2;
  const availH = canvasH - pad * 2;
  let placed = content;
  if (artwork.lockup) {
    const k = Math.min(availW / contentW, availH / contentH) * scale;
    const tx = (canvasW - contentW * k) / 2;
    const ty = (canvasH - contentH * k) / 2;
    placed = '<g transform="translate(' + fmt(tx) + " " + fmt(ty) + ") scale(" + fmt(k) + ')">' + content + "</g>";
  } else if (square && Math.abs(contentW / contentH - 1) > 0.001) {
    // Letterbox a wide artwork (wordmark) on a square canvas, e.g. for app icons.
    const k = Math.min(availW / contentW, availH / contentH) * scale;
    const tx = (canvasW - contentW * k) / 2;
    const ty = (canvasH - contentH * k) / 2;
    placed = '<g transform="translate(' + fmt(tx) + " " + fmt(ty) + ") scale(" + fmt(k) + ')">' + content + "</g>";
  } else {
    const k0x = canvasW / contentW;
    const k0y = canvasH / contentH;
    const k = Math.min(availW / contentW, availH / contentH) * scale;
    if (padding === 0 && scale === 1) {
      placed = k0x === 1 && k0y === 1 ? content : '<g transform="scale(' + fmt(k0x) + " " + fmt(k0y) + ')">' + content + "</g>";
    } else {
      const tx = (canvasW - contentW * k) / 2;
      const ty = (canvasH - contentH * k) / 2;
      placed = '<g transform="translate(' + fmt(tx) + " " + fmt(ty) + ") scale(" + fmt(k) + ')">' + content + "</g>";
    }
  }

  const radius = options.cornerRadius ? options.cornerRadius * short : 0;
  let clip = "";
  if (radius > 0) {
    defs.push('<clipPath id="' + prefix + 'clip"><rect width="' + fmt(canvasW) + '" height="' + fmt(canvasH) + '" rx="' + fmt(radius) + '" ry="' + fmt(radius) + '"/></clipPath>');
    clip = ' clip-path="url(#' + prefix + 'clip)"';
  }

  const transparent = options.transparent ?? false;
  const bg = transparent || artwork.fixedArt
    ? ""
    : '<rect width="' + fmt(canvasW) + '" height="' + fmt(canvasH) + '" fill="' + bgFill + '"/>';
  // Scene artworks and icons carry their own full-bleed background rect; hide it when transparent.
  if (transparent) placed = stripBackgroundRect(placed);

  const size = options.size;
  const outW = size ?? canvasW;
  const outH = size ? (canvasH / canvasW) * size : canvasH;

  const nl = options.pretty ? "\n" : "";
  const body = [defs.length ? "<defs>" + defs.join("") + "</defs>" : "", bg, placed].filter(Boolean).join(nl);
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + fmt(outW) + '" height="' + fmt(outH) + '" viewBox="0 0 ' + fmt(canvasW) + " " + fmt(canvasH) + '">' +
    nl + (clip ? "<g" + clip + ">" : "") + body + (clip ? "</g>" : "") + nl + "</svg>\n"
  );
}

/** Remove full-canvas background rects, leaving rects inside <mask> definitions alone. */
export function stripBackgroundRect(markup: string): string {
  const masks: string[] = [];
  const guarded = markup.replace(/<mask\b[\s\S]*?<\/mask>/g, (m) => {
    masks.push(m);
    return "<!--mask" + (masks.length - 1) + "-->";
  });
  const stripped = guarded.replace(/<rect\b(?=[^>]*\bwidth="(?:100%|1024|350)")(?=[^>]*\bheight="(?:100%|1024|350)")[^>]*\/>/g, "");
  return stripped.replace(/<!--mask(\d+)-->/g, (_m, i: string) => masks[Number(i)]!);
}
