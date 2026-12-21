/** Entry used by scripts/export-icons.mjs. */
import { ARTWORKS, getArtwork, getPreset } from "../brands";
import { colorsFor, renderSvg, type RenderOptions } from "./renderSvg";

export { ARTWORKS };

export function renderArtwork(artworkId: string, presetId: string | undefined, options: RenderOptions = {}): string {
  const artwork = getArtwork(artworkId);
  const preset = getPreset(artwork, presetId ?? artwork.defaultPreset);
  return renderSvg(artwork, colorsFor(artwork, preset), { gradient: preset.gradient, ...options });
}
