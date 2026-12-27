import portiqueSvg from "./art/incorporate-portique.svg?raw";
import monogrammeSvg from "./art/incorporate-monogramme.svg?raw";
import charteSvg from "./art/incorporate-charte.svg?raw";
import seuilSvg from "./art/incorporate-seuil.svg?raw";
import wordmarkSvg from "./art/incorporate-wordmark.svg?raw";
import { LOMI_DASHBOARD_BLUE } from "./lomi";
import type { Artwork, Brand, Preset } from "./types";

/**
 * Incorporate by lomi. — built around the exact lomi. Dashboard Blue
 * (lomiafrica/dashboard src/lib/utils/brand-palette.ts "sky" scale:
 *  400: #326FDA, 500: #2667D7, 600: #2563EB, 700: #0F3F9A, 800: #0C327B, 950: #081E4A).
 */
const ICON_PRESETS: Preset[] = [
  {
    id: "dashboard-blue",
    name: "Dashboard Blue (Primary)",
    group: "Core",
    colors: {
      background: LOMI_DASHBOARD_BLUE.b400,
      backgroundMid: LOMI_DASHBOARD_BLUE.b600,
      backgroundEnd: LOMI_DASHBOARD_BLUE.b700,
      mark: "#FFFFFF",
      accent: "#C4DAF8",
    },
  },
  {
    id: "dashboard-blue-flat",
    name: "Dashboard Blue Flat",
    group: "Core",
    colors: {
      background: LOMI_DASHBOARD_BLUE.b600,
      backgroundMid: LOMI_DASHBOARD_BLUE.b600,
      backgroundEnd: LOMI_DASHBOARD_BLUE.b600,
      mark: "#FFFFFF",
      accent: "#E8F0FC",
    },
    gradient: false,
  },
  {
    id: "navy-gold",
    name: "Deep Navy + Gold",
    group: "Light / Dark",
    colors: {
      background: LOMI_DASHBOARD_BLUE.b700,
      backgroundMid: LOMI_DASHBOARD_BLUE.b900,
      backgroundEnd: LOMI_DASHBOARD_BLUE.b950,
      mark: "#F5F8FD",
      accent: "#D9A441",
    },
  },
  {
    id: "paper-blue",
    name: "Paper + Dashboard Blue",
    group: "Light / Dark",
    colors: {
      background: "#F5F8FD",
      backgroundMid: "#E8F0FC",
      backgroundEnd: "#E8F0FC",
      mark: LOMI_DASHBOARD_BLUE.b600,
      accent: LOMI_DASHBOARD_BLUE.b700,
    },
    gradient: false,
  },
  {
    id: "obsidian-blue",
    name: "Obsidian + Blue",
    group: "Light / Dark",
    colors: {
      background: "#16161C",
      backgroundMid: "#0F0F12",
      backgroundEnd: "#08080A",
      mark: "#FFFFFF",
      accent: LOMI_DASHBOARD_BLUE.b600,
    },
  },
  {
    id: "emerald-original",
    name: "Pine Original",
    group: "Colorways",
    colors: {
      background: "#2F6A52",
      backgroundMid: "#1E4636",
      backgroundEnd: "#102A20",
      mark: "#F3EFE4",
      accent: "#D9A441",
    },
  },
  {
    id: "charter-original",
    name: "Charter Seal Original",
    group: "Colorways",
    colors: {
      background: "#2B2822",
      backgroundMid: "#1A1814",
      backgroundEnd: "#0C0B09",
      mark: "#F3EFE4",
      accent: "#D9A441",
    },
  },
  {
    id: "mono-black",
    name: "Monochrome Black",
    group: "Monochrome",
    colors: { background: "#000000", backgroundMid: "#000000", backgroundEnd: "#000000", mark: "#FFFFFF", accent: "#FFFFFF" },
    gradient: false,
  },
  {
    id: "mono-white",
    name: "Monochrome White",
    group: "Monochrome",
    colors: { background: "#FFFFFF", backgroundMid: "#FFFFFF", backgroundEnd: "#FFFFFF", mark: "#000000", accent: "#000000" },
    gradient: false,
  },
];

const LOCKUP_PRESETS: Preset[] = [
  {
    id: "dashboard-blue-light",
    name: "Light + Blue Tile",
    group: "Core",
    colors: {
      background: "#FFFFFF",
      iconBg: LOMI_DASHBOARD_BLUE.b600,
      mark: "#FFFFFF",
      text: "#0F0F12",
      accent: LOMI_DASHBOARD_BLUE.b600,
    },
    gradient: false,
  },
  {
    id: "dashboard-blue-dark",
    name: "Dark + Blue Tile",
    group: "Core",
    colors: {
      background: "#0F0F12",
      iconBg: LOMI_DASHBOARD_BLUE.b600,
      mark: "#FFFFFF",
      text: "#FFFFFF",
      accent: LOMI_DASHBOARD_BLUE.b300,
    },
    gradient: false,
  },
  {
    id: "full-blue",
    name: "Full Dashboard Blue",
    group: "Colorways",
    colors: {
      background: LOMI_DASHBOARD_BLUE.b400,
      backgroundEnd: LOMI_DASHBOARD_BLUE.b700,
      iconBg: LOMI_DASHBOARD_BLUE.b950,
      mark: "#FFFFFF",
      text: "#FFFFFF",
      accent: "#C4DAF8",
    },
  },
  {
    id: "paper-blue",
    name: "Ice + Blue",
    group: "Light / Dark",
    colors: {
      background: "#F5F8FD",
      iconBg: LOMI_DASHBOARD_BLUE.b600,
      mark: "#FFFFFF",
      text: LOMI_DASHBOARD_BLUE.b950,
      accent: LOMI_DASHBOARD_BLUE.b600,
    },
    gradient: false,
  },
  {
    id: "mono-black",
    name: "Monochrome Black",
    group: "Monochrome",
    colors: { background: "#000000", iconBg: "#000000", mark: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF" },
    gradient: false,
  },
  {
    id: "mono-white",
    name: "Monochrome White",
    group: "Monochrome",
    colors: { background: "#FFFFFF", iconBg: "#FFFFFF", mark: "#000000", text: "#000000", accent: "#000000" },
    gradient: false,
  },
];

const portique: Artwork = {
  id: "incorporate-icon",
  brand: "incorporate",
  name: "Incorporate App Icon (Portique)",
  kind: "icon",
  source: "Incorporate Portique geometry styled in exact lomi. Dashboard Blue (#2563EB / #326FDA → #0F3F9A)",
  svg: portiqueSvg,
  width: 1024,
  height: 1024,
  slots: ["background", "backgroundMid", "backgroundEnd", "mark"],
  presets: ICON_PRESETS,
  defaultPreset: "dashboard-blue",
  note: "Primary Incorporate by lomi. app icon using the exact lomi. Dashboard Blue scale for cross-app consistency.",
};

const monogram: Artwork = {
  id: "incorporate-monogram",
  brand: "incorporate",
  name: "Incorporate Monogram (I)",
  kind: "icon",
  source: "Incorporate Monogramme geometry styled in exact lomi. Dashboard Blue (#2563EB)",
  svg: monogrammeSvg,
  width: 1024,
  height: 1024,
  slots: ["background", "backgroundMid", "backgroundEnd", "mark"],
  presets: ICON_PRESETS,
  defaultPreset: "dashboard-blue",
};

const charte: Artwork = {
  id: "incorporate-charte",
  brand: "incorporate",
  name: "Incorporate Charte (Charter & Seal)",
  kind: "icon",
  source: "Incorporate Charte geometry (lomiafrica/incorporate-ios AppIcon) with Dashboard Blue & original presets",
  svg: charteSvg,
  width: 1024,
  height: 1024,
  slots: ["background", "backgroundMid", "backgroundEnd", "mark", "accent"],
  presets: ICON_PRESETS,
  defaultPreset: "dashboard-blue",
};

const seuil: Artwork = {
  id: "incorporate-seuil",
  brand: "incorporate",
  name: "Incorporate Seuil (Threshold)",
  kind: "icon",
  source: "Incorporate Seuil geometry with Dashboard Blue & gold threshold accent",
  svg: seuilSvg,
  width: 1024,
  height: 1024,
  slots: ["background", "backgroundMid", "backgroundEnd", "mark", "accent"],
  presets: ICON_PRESETS,
  defaultPreset: "dashboard-blue",
};

const wordmark: Artwork = {
  id: "incorporate-wordmark",
  brand: "incorporate",
  name: "Incorporate wordmark",
  kind: "wordmark",
  source: "Official Incorporate wordmark outlines from incorporate.africa (same custom letterforms as the lomi. wordmark)",
  svg: wordmarkSvg,
  width: 6790,
  height: 1376,
  slots: ["background", "backgroundEnd", "text"],
  presets: LOCKUP_PRESETS,
  defaultPreset: "dashboard-blue-light",
};

const lockup: Artwork = {
  id: "incorporate-lockup",
  brand: "incorporate",
  name: "Incorporate icon + wordmark",
  kind: "lockup",
  source: "composed from incorporate-icon and incorporate-wordmark",
  svg: "",
  width: 1600,
  height: 512,
  slots: ["background", "backgroundEnd", "iconBg", "mark", "text"],
  presets: LOCKUP_PRESETS,
  defaultPreset: "dashboard-blue-light",
  lockup: { icon: "incorporate-icon", wordmark: "incorporate-wordmark", layout: "horizontal", iconTile: true },
};

export const incorporate: Brand = {
  id: "incorporate",
  name: "Incorporate",
  artworks: [portique, monogram, charte, seuil, wordmark, lockup],
};
