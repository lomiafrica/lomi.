import { PALETTE } from "../brand/palette";
import type { MarkSilhouette } from "./shapes";
import { MARK_SILHOUETTES, PICKER_SILHOUETTES } from "./shapes";

/**
 * Mark fills as the phone app paints them (sampled from the iOS references,
 * equal to the shipped `CHARACTER_COLORS`). `black` is Nomad itself: white on dark.
 */
export const MARK_FILL = {
  black: "#FFFFFF",
  brown: "#936439",
  red: "#FF263C",
  orange: PALETTE.orange,
  yellow: "#FF9800",
  green: "#00C972",
  cyan: "#00BCA6",
  /** Theme blue. Deeper than sky, lighter than Logo Night. */
  blue: PALETTE.stream,
  violet: "#9159FE",
  magenta: "#FF309B",
  gray: "#777777",
  /** Desert sand. Was a paler gold. */
  horizon: PALETTE.sand,
  /** High air above the day sky. Kept so an older bot still paints. */
  air: "#C5E4FF",
  /** Logo Night, the light edge. */
  sky: PALETTE.sky,
  /** Logo Night, the light edge. Was a green cyan. */
  ocean: PALETTE.sky,
  /** A fresh spring green. */
  fresh: "#62D66A",
  /** Dark paper. The ring stays this brown instead of lighting up. */
  paper: "#4A3228",
  /** Ash. A dark warm grey, not another blue. */
  ash: "#6E6964",
  /** Logo Day, the light edge of the day gradient. Not an agent color. */
  ember: PALETTE.ember,
  /** Agent rose. Replaces the second orange. */
  rose: PALETTE.rose,
  /** Logo Night ground. Kept so an older bot still paints. */
  open: PALETTE.blue,
  /** Desert night sky. Kept so an older bot still paints. */
  deep: PALETTE.night,
  /** Was the desert night sky. That navy vanished on a dark screen, so it paints rose. */
  night: PALETTE.rose,
  /**
   * One ink. White on the dark canvas, black on a light one,
   * so the ring reads as solid light or solid dark matter.
   */
  ink: "#FFFFFF",
} as const;

export type MarkColor = keyof typeof MARK_FILL;

export const COLOR_LABELS = {
  black: "Nomad",
  brown: "Brown",
  red: "Red",
  orange: "Orange",
  yellow: "Yellow",
  green: "Green",
  cyan: "Cyan",
  blue: "Blue",
  violet: "Violet",
  magenta: "Magenta",
  gray: "Gray",
  horizon: "Horizon",
  air: "Air",
  sky: "Sky",
  open: "Open",
  deep: "Deep",
  night: "Night",
  ember: "Ember",
  rose: "Rose",
  ocean: "Sky",
  fresh: "Fresh",
  paper: "Paper",
  ash: "Ash",
  ink: "Ink",
};

/** The canvas starts dark. `applyAppearance` flips this with the theme. */
let canvasIsLight = false;
const canvasListeners = new Set<() => void>();
let canvasNotice = false;

/** Called while the theme provider renders, so marks hear about it after. */
export function setCanvasLight(light: boolean): void {
  if (canvasIsLight === light) return;
  canvasIsLight = light;
  if (canvasNotice) return;
  canvasNotice = true;
  queueMicrotask(() => {
    canvasNotice = false;
    for (const listener of canvasListeners) listener();
  });
}

export function subscribeCanvasLight(listener: () => void): () => void {
  canvasListeners.add(listener);
  return () => {
    canvasListeners.delete(listener);
  };
}

export function readCanvasLight(): boolean {
  return canvasIsLight;
}

/** The paint for a mark. Ink follows the canvas; every other color is fixed. */
export function markPaint(color: MarkColor): string {
  if (color === "ink") return canvasIsLight ? PALETTE.matter : PALETTE.white;
  if (color === "blue")
    return canvasIsLight ? PALETTE.stream : PALETTE.streamNight;
  if (!canvasIsLight) {
    if (color === "deep") return PALETTE.sky;
    if (color === "paper") return "#E6C2A6";
    if (color === "ash" || color === "gray") return "#D6D1CB";
  }
  return MARK_FILL[color];
}

/** Pale fills need dark type. Ink is a white bubble on this dark canvas. */
export function markTypeIsDark(color: MarkColor): boolean {
  if (color === "ink") return !canvasIsLight;
  return (
    color === "black" ||
    color === "yellow" ||
    color === "cyan" ||
    color === "horizon" ||
    color === "air" ||
    color === "ocean" ||
    color === "ember" ||
    color === "fresh" ||
    (!canvasIsLight &&
      (color === "paper" || color === "ash" || color === "gray")) ||
    (color === "blue" && !canvasIsLight)
  );
}

/**
 * Colors a Bot can pick, warm to cool: fire, gold, paper, green, sky, blue, rose, then white.
 * Ink is white here and black on a light canvas.
 * `black` is reserved for Nomad itself.
 */
export const BOT_COLORS: readonly MarkColor[] = [
  "red",
  "orange",
  "horizon",
  "paper",
  "fresh",
  "ocean",
  "blue",
  "rose",
  "ink",
];

export function isMarkColor(value: string): value is MarkColor {
  return Object.prototype.hasOwnProperty.call(MARK_FILL, value);
}

export function isMarkSilhouette(value: string): value is MarkSilhouette {
  for (const item of MARK_SILHOUETTES) {
    if (item === value) return true;
  }
  return false;
}

function shippedRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value + 1831565813) | 0;
    let next = Math.imul(value ^ (value >>> 15), 1 | value);
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function fnv1a(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
}

/** Same deterministic pick the shipped renderer uses when a Bot has no saved color. */
export function colorForName(name: string): MarkColor {
  const seed = (fnv1a(name) ^ Math.imul(1, 2654435769)) >>> 0;
  const index = Math.floor(
    shippedRandom((seed ^ 2654435769) >>> 0)() * BOT_COLORS.length,
  );
  return BOT_COLORS[index] ?? "orange";
}

export function silhouetteForName(name: string): MarkSilhouette {
  let hash = fnv1a(name);
  hash = Math.imul(hash ^ (hash >>> 16), 73244475);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  hash = (hash ^ (hash >>> 16)) >>> 0;
  return PICKER_SILHOUETTES[hash % PICKER_SILHOUETTES.length] ?? "star";
}
