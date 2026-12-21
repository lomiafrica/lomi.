import iconSvg from "./art/lomi-icon.svg?raw";
import wordmarkSvg from "./art/lomi-wordmark.svg?raw";
import type { Artwork, Brand, Preset } from "./types";

/**
 * lomi. production colors.
 * Icon: white mark (#FFFFFF) on near-black (#0F0F12), as shipped in
 * lomiafrica/lomi-app AppIcon and lomiafrica/website public/logo.webp.
 * Wordmark: black on light surfaces (lomi_d.webp), white on dark (lomi_l.webp).
 */
const ICON_PRESETS: Preset[] = [
  { id: "production", name: "Production Original", group: "Core", colors: { background: "#0F0F12", mark: "#FFFFFF" }, gradient: false },
  { id: "day", name: "Day", group: "Light / Dark", colors: { background: "#FFFFFF", mark: "#0F0F12" }, gradient: false },
  { id: "night", name: "Night", group: "Light / Dark", colors: { background: "#0A0A0B", backgroundEnd: "#1D1D22", mark: "#FFFFFF" } },
  { id: "sand", name: "Sand", group: "Colorways", colors: { background: "#F6CC82", backgroundEnd: "#E7A95C", mark: "#3A2412" } },
  { id: "ocean", name: "Ocean", group: "Colorways", colors: { background: "#1C7ED6", backgroundEnd: "#5DB2EC", mark: "#FFFFFF" } },
  { id: "cobalt", name: "Cobalt", group: "Colorways", colors: { background: "#2563EB", backgroundEnd: "#1D3474", mark: "#FFFFFF" } },
  { id: "forest", name: "Forest", group: "Colorways", colors: { background: "#0F3D32", backgroundEnd: "#2A7660", mark: "#F6F3EC" } },
  { id: "sunset", name: "Sunset", group: "Colorways", colors: { background: "#FF6700", backgroundEnd: "#C23B78", mark: "#FFF4E6" } },
  { id: "terracotta", name: "Terracotta", group: "Colorways", colors: { background: "#B4531F", backgroundEnd: "#8C3B14", mark: "#FFF4E6" } },
  { id: "rose", name: "Rose", group: "Colorways", colors: { background: "#C23B78", backgroundEnd: "#7E1F4C", mark: "#FFFFFF" } },
  { id: "mono-black", name: "Monochrome Black", group: "Monochrome", colors: { background: "#000000", mark: "#FFFFFF" }, gradient: false },
  { id: "mono-white", name: "Monochrome White", group: "Monochrome", colors: { background: "#FFFFFF", mark: "#000000" }, gradient: false },
];

const WORDMARK_PRESETS: Preset[] = [
  { id: "production", name: "Production Original (dark text)", group: "Core", colors: { background: "#FFFFFF", mark: "#000000" }, gradient: false },
  { id: "production-dark", name: "Production Original (light text)", group: "Core", colors: { background: "#0F0F0F", mark: "#FFFFFF" }, gradient: false },
  { id: "day", name: "Day", group: "Light / Dark", colors: { background: "#FFFFFF", mark: "#0F0F12" }, gradient: false },
  { id: "night", name: "Night", group: "Light / Dark", colors: { background: "#0A0A0B", backgroundEnd: "#1D1D22", mark: "#FFFFFF" } },
  { id: "sand", name: "Sand", group: "Colorways", colors: { background: "#F6CC82", backgroundEnd: "#E7A95C", mark: "#3A2412" } },
  { id: "ocean", name: "Ocean", group: "Colorways", colors: { background: "#1C7ED6", backgroundEnd: "#5DB2EC", mark: "#FFFFFF" } },
  { id: "cobalt", name: "Cobalt", group: "Colorways", colors: { background: "#2563EB", backgroundEnd: "#1D3474", mark: "#FFFFFF" } },
  { id: "forest", name: "Forest", group: "Colorways", colors: { background: "#0F3D32", backgroundEnd: "#2A7660", mark: "#F6F3EC" } },
  { id: "sunset", name: "Sunset", group: "Colorways", colors: { background: "#FF6700", backgroundEnd: "#C23B78", mark: "#FFF4E6" } },
  { id: "terracotta", name: "Terracotta", group: "Colorways", colors: { background: "#B4531F", backgroundEnd: "#8C3B14", mark: "#FFF4E6" } },
  { id: "mono-black", name: "Monochrome Black", group: "Monochrome", colors: { background: "#000000", mark: "#FFFFFF" }, gradient: false },
  { id: "mono-white", name: "Monochrome White", group: "Monochrome", colors: { background: "#FFFFFF", mark: "#000000" }, gradient: false },
];

const icon: Artwork = {
  id: "lomi-icon",
  brand: "lomi",
  name: "lomi. icon",
  kind: "icon",
  source: "lomiafrica/website src/app/icon.svg (= lomiafrica/lomi. apps/docs/app/icon.svg = lomiafrica/dashboard public/icon.svg)",
  svg: iconSvg,
  width: 350,
  height: 350,
  slots: ["background", "backgroundEnd", "mark"],
  presets: ICON_PRESETS,
  defaultPreset: "production",
  note: "Exact vector paths from the production favicon. The faint glass overlay raster embedded in that file is left out so the mark can be recolored.",
};

const wordmark: Artwork = {
  id: "lomi-wordmark",
  brand: "lomi",
  name: "lomi. wordmark",
  kind: "wordmark",
  source: "traced from lomiafrica/website public/company/lomi_d.webp (production header wordmark), IoU 0.9986",
  svg: wordmarkSvg,
  width: 2421,
  height: 902,
  slots: ["background", "backgroundEnd", "mark"],
  presets: WORDMARK_PRESETS,
  defaultPreset: "production",
  note: "No vector wordmark exists in the repos; this outline was traced from the production raster wordmark.",
};

const lockup: Artwork = {
  id: "lomi-lockup",
  brand: "lomi",
  name: "lomi. icon + wordmark",
  kind: "lockup",
  source: "composed from lomi-icon and lomi-wordmark",
  svg: "",
  width: 1600,
  height: 512,
  slots: ["background", "backgroundEnd", "mark"],
  presets: WORDMARK_PRESETS,
  defaultPreset: "production",
  lockup: { icon: "lomi-icon", wordmark: "lomi-wordmark" },
};

export const lomi: Brand = { id: "lomi", name: "lomi.", artworks: [icon, wordmark, lockup] };
