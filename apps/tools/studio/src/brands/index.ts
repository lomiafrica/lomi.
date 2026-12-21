import { alize } from "./alize";
import { incorporate } from "./incorporate";
import { lomi } from "./lomi";
import { nomad } from "./nomad";
import type { Artwork, Brand, BrandId, Preset } from "./types";

export * from "./types";
export { alize, incorporate, lomi, nomad };
export { LOMI_DASHBOARD_BLUE } from "./lomi";

export const BRANDS: readonly Brand[] = [lomi, nomad, alize, incorporate];

export const ARTWORKS: readonly Artwork[] = BRANDS.flatMap((b) => b.artworks);

export function getBrand(id: string): Brand {
  const brand = BRANDS.find((b) => b.id === (id as BrandId));
  if (!brand) throw new Error("Unknown brand: " + id);
  return brand;
}

export function getArtwork(id: string): Artwork {
  const art = ARTWORKS.find((a) => a.id === id);
  if (!art) throw new Error("Unknown artwork: " + id);
  return art;
}

export function getPreset(artwork: Artwork, id: string): Preset {
  const preset = artwork.presets.find((p) => p.id === id);
  if (!preset) throw new Error("Unknown preset " + id + " for " + artwork.id);
  return preset;
}
