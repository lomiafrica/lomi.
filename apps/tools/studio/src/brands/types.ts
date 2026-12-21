/** Shared types for every brand and artwork in studio. */

export type BrandId = "lomi" | "nomad" | "alize";

/** Color slots an artwork can expose to the live tweaker. */
export type SlotKey = "background" | "backgroundMid" | "backgroundEnd" | "mark" | "accent";

export const SLOT_LABELS: Record<SlotKey, string> = {
  background: "Background",
  backgroundMid: "Gradient middle",
  backgroundEnd: "Gradient end",
  mark: "Mark",
  accent: "Accent",
};

export type Colors = {
  background: string;
  backgroundMid?: string;
  backgroundEnd?: string;
  mark: string;
  accent?: string;
};

export type PresetGroup = "Core" | "Light / Dark" | "Colorways" | "Places" | "Monochrome";

export type Preset = {
  id: string;
  name: string;
  group: PresetGroup;
  colors: Colors;
  /** false renders a flat background even when the artwork has a gradient. Default true. */
  gradient?: boolean;
};

export type ArtworkKind = "icon" | "wordmark" | "lockup" | "scene";

export type Artwork = {
  id: string;
  brand: BrandId;
  name: string;
  kind: ArtworkKind;
  /** Where the exact geometry came from. */
  source: string;
  /** Full source SVG. Color slots are written as {{slot}} tokens. */
  svg: string;
  /** Canvas size in SVG user units. */
  width: number;
  height: number;
  slots: SlotKey[];
  presets: Preset[];
  defaultPreset: string;
  /** Artwork whose background is a fixed illustration (desert, photo scenes). */
  fixedArt?: boolean;
  /** Lockups are composed from other artworks at render time. */
  lockup?: { icon: string; wordmark: string };
  note?: string;
};

export type Brand = {
  id: BrandId;
  name: string;
  artworks: Artwork[];
};
