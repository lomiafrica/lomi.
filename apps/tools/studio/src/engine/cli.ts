/** Entry used by scripts/export-icons.mjs. */
import { ARTWORKS, getArtwork, getPreset } from "../brands";
import type { Colors } from "../brands/types";
import { colorsFor, renderSvg, type RenderOptions } from "./renderSvg";

export { ARTWORKS };

export function renderArtwork(
  artworkId: string,
  presetId: string | undefined,
  options: RenderOptions = {},
  overrides: Partial<Colors> = {},
): string {
  const artwork = getArtwork(artworkId);
  const preset = getPreset(artwork, presetId ?? artwork.defaultPreset);
  return renderSvg(artwork, colorsFor(artwork, preset, overrides), { gradient: preset.gradient, ...options });
}
