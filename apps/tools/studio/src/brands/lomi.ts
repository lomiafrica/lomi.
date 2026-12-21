import iconSvg from "./art/lomi-icon.svg?raw";
import legacySvg from "./art/lomi-legacy.svg?raw";
import wordmarkSvg from "./art/lomi-wordmark.svg?raw";
import type { Artwork, Brand, Preset } from "./types";

/**
 * Exact lomi. Dashboard Blue scale from lomiafrica/dashboard src/lib/utils/brand-palette.ts ("sky").
 * 300: #4A7FE0 · 400: #326FDA · 500: #2667D7 · 600: #2563EB · 700: #0F3F9A · 800: #0C327B · 900: #0A2862
 */
export const LOMI_DASHBOARD_BLUE = {
  b300: "#4A7FE0",
  b400: "#326FDA",
  b500: "#2667D7",
  b600: "#2563EB",
  b700: "#0F3F9A",
  b800: "#0C327B",
  b900: "#0A2862",
  b950: "#081E4A",
} as const;

const ICON_PRESETS: Preset[] = [
  { id: "production", name: "Production Original", group: "Core", colors: { background: "#0F0F12", mark: "#FFFFFF", accent: "#FFFFFF" }, gradient: false },
  { id: "dashboard-blue", name: "Dashboard Blue", group: "Core", colors: { background: LOMI_DASHBOARD_BLUE.b400, backgroundMid: LOMI_DASHBOARD_BLUE.b600, backgroundEnd: LOMI_DASHBOARD_BLUE.b700, mark: "#FFFFFF", accent: "#FFFFFF" } },
  { id: "day", name: "Day", group: "Light / Dark", colors: { background: "#FFFFFF", mark: "#0F0F12", accent: "#0F0F12" }, gradient: false },
  { id: "night", name: "Night", group: "Light / Dark", colors: { background: "#0A0A0B", backgroundEnd: "#1D1D22", mark: "#FFFFFF", accent: "#FFFFFF" } },
  { id: "blue-orb", name: "Obsidian + Blue Orb", group: "Colorways", colors: { background: "#0F0F12", backgroundEnd: "#18181F", mark: "#FFFFFF", accent: LOMI_DASHBOARD_BLUE.b600 } },
  { id: "sand", name: "Sand", group: "Colorways", colors: { background: "#F6CC82", backgroundEnd: "#E7A95C", mark: "#3A2412", accent: "#3A2412" } },
  { id: "ocean", name: "Ocean", group: "Colorways", colors: { background: "#1C7ED6", backgroundEnd: "#5DB2EC", mark: "#FFFFFF", accent: "#FFFFFF" } },
  { id: "cobalt", name: "Cobalt", group: "Colorways", colors: { background: "#2563EB", backgroundEnd: "#0F3F9A", mark: "#FFFFFF", accent: "#FFFFFF" } },
  { id: "forest", name: "Forest", group: "Colorways", colors: { background: "#0F3D32", backgroundEnd: "#2A7660", mark: "#F6F3EC", accent: "#E0B15A" } },
  { id: "sunset", name: "Sunset", group: "Colorways", colors: { background: "#FF6700", backgroundEnd: "#C23B78", mark: "#FFF4E6", accent: "#FFF4E6" } },
  { id: "terracotta", name: "Terracotta", group: "Colorways", colors: { background: "#B4531F", backgroundEnd: "#8C3B14", mark: "#FFF4E6", accent: "#F6CC82" } },
  { id: "mono-black", name: "Monochrome Black", group: "Monochrome", colors: { background: "#000000", mark: "#FFFFFF", accent: "#FFFFFF" }, gradient: false },
  { id: "mono-white", name: "Monochrome White", group: "Monochrome", colors: { background: "#FFFFFF", mark: "#000000", accent: "#000000" }, gradient: false },
];

const WORDMARK_PRESETS: Preset[] = [
  { id: "production", name: "Production (Light Bg)", group: "Core", colors: { background: "#FFFFFF", mark: "#000000", text: "#000000", accent: "#000000" }, gradient: false },
  { id: "production-dark", name: "Production (Dark Bg)", group: "Core", colors: { background: "#0F0F0F", mark: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF" }, gradient: false },
  { id: "dashboard-blue", name: "Dashboard Blue", group: "Core", colors: { background: LOMI_DASHBOARD_BLUE.b600, backgroundEnd: LOMI_DASHBOARD_BLUE.b700, mark: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF" } },
  { id: "blue-dot", name: "Light + Blue Dot", group: "Colorways", colors: { background: "#FFFFFF", mark: "#0F0F12", text: "#0F0F12", accent: LOMI_DASHBOARD_BLUE.b600 }, gradient: false },
  { id: "dark-blue-dot", name: "Dark + Blue Dot", group: "Colorways", colors: { background: "#0F0F12", mark: "#FFFFFF", text: "#FFFFFF", accent: LOMI_DASHBOARD_BLUE.b600 }, gradient: false },
  { id: "night", name: "Night", group: "Light / Dark", colors: { background: "#0A0A0B", backgroundEnd: "#1D1D22", mark: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF" } },
  { id: "sand", name: "Sand", group: "Colorways", colors: { background: "#F6CC82", backgroundEnd: "#E7A95C", mark: "#3A2412", text: "#3A2412", accent: "#8C3B14" } },
  { id: "forest", name: "Forest", group: "Colorways", colors: { background: "#0F3D32", backgroundEnd: "#2A7660", mark: "#F6F3EC", text: "#F6F3EC", accent: "#E0B15A" } },
  { id: "sunset", name: "Sunset", group: "Colorways", colors: { background: "#FF6700", backgroundEnd: "#C23B78", mark: "#FFF4E6", text: "#FFF4E6", accent: "#FFF4E6" } },
  { id: "mono-black", name: "Monochrome Black", group: "Monochrome", colors: { background: "#000000", mark: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF" }, gradient: false },
  { id: "mono-white", name: "Monochrome White", group: "Monochrome", colors: { background: "#FFFFFF", mark: "#000000", text: "#000000", accent: "#000000" }, gradient: false },
];

const LOCKUP_PRESETS: Preset[] = [
  { id: "production", name: "Production Light", group: "Core", colors: { background: "#FFFFFF", iconBg: "#0F0F12", mark: "#FFFFFF", text: "#0F0F12", accent: "#0F0F12" }, gradient: false },
  { id: "production-dark", name: "Production Dark", group: "Core", colors: { background: "#0F0F12", iconBg: "#1C1C22", mark: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF" }, gradient: false },
  { id: "dashboard-blue", name: "Dashboard Blue Tile", group: "Core", colors: { background: "#FFFFFF", iconBg: LOMI_DASHBOARD_BLUE.b600, mark: "#FFFFFF", text: "#0F0F12", accent: LOMI_DASHBOARD_BLUE.b600 }, gradient: false },
  { id: "dashboard-blue-dark", name: "Dark + Blue Tile", group: "Light / Dark", colors: { background: "#0A0A0B", iconBg: LOMI_DASHBOARD_BLUE.b600, mark: "#FFFFFF", text: "#FFFFFF", accent: LOMI_DASHBOARD_BLUE.b300 }, gradient: false },
  { id: "full-blue", name: "Full Dashboard Blue", group: "Colorways", colors: { background: LOMI_DASHBOARD_BLUE.b600, backgroundEnd: LOMI_DASHBOARD_BLUE.b700, iconBg: "#081E4A", mark: "#FFFFFF", text: "#FFFFFF", accent: "#C4DAF8" } },
  { id: "sand", name: "Sand", group: "Colorways", colors: { background: "#FFF4E6", iconBg: "#3A2412", mark: "#F6CC82", text: "#3A2412", accent: "#B4531F" }, gradient: false },
  { id: "mono-black", name: "Monochrome Black", group: "Monochrome", colors: { background: "#000000", iconBg: "#000000", mark: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF" }, gradient: false },
  { id: "mono-white", name: "Monochrome White", group: "Monochrome", colors: { background: "#FFFFFF", iconBg: "#FFFFFF", mark: "#000000", text: "#000000", accent: "#000000" }, gradient: false },
];

const icon: Artwork = {
  id: "lomi-icon",
  brand: "lomi",
  name: "lomi. icon",
  kind: "icon",
  source: "lomiafrica/website src/app/icon.svg (= lomi. apps/docs/app/icon.svg = dashboard public/icon.svg = design brand/icons/icon.svg)",
  svg: iconSvg,
  width: 350,
  height: 350,
  slots: ["background", "backgroundEnd", "mark", "accent"],
  presets: ICON_PRESETS,
  defaultPreset: "production",
  note: "Exact 3-path production vector geometry. Wings use Logo/Icon color; orb uses Accent color.",
};

const appIcon: Artwork = {
  id: "lomi-app-icon",
  brand: "lomi",
  name: "lomi. App Icon (iOS / Terminal)",
  kind: "icon",
  source: "lomiafrica/lomi-app AppIcon, lomiafrica/terminal AppIcon & BrandIcon, lomiafrica/pos assets/terminal/icon.png, dashboard public/icon.png",
  svg: iconSvg,
  width: 350,
  height: 350,
  slots: ["background", "backgroundMid", "backgroundEnd", "mark", "accent"],
  presets: ICON_PRESETS,
  defaultPreset: "production",
  defaultPadding: 0.24,
  note: "Exact lomi. mark centered at 51.5% safe-zone scale on #0F0F12, matching the shipped iOS Dashboard & Terminal App Store icons.",
};

const dashboardIcon: Artwork = {
  id: "lomi-dashboard-icon",
  brand: "lomi",
  name: "lomi. Dashboard Blue Icon",
  kind: "icon",
  source: "Exact lomi. mark + lomiafrica/dashboard src/lib/utils/brand-palette.ts (sky scale #2563EB / #326FDA → #0F3F9A)",
  svg: iconSvg,
  width: 350,
  height: 350,
  slots: ["background", "backgroundMid", "backgroundEnd", "mark", "accent"],
  presets: ICON_PRESETS,
  defaultPreset: "dashboard-blue",
  defaultPadding: 0.2,
};

const favicon: Artwork = {
  id: "lomi-favicon",
  brand: "lomi",
  name: "lomi. Favicon / Monochrome",
  kind: "icon",
  source: "lomiafrica/lomi. apps/docs/app/icon.svg & apps/mcp/openai-plugin/assets/icon*.png",
  svg: iconSvg,
  width: 350,
  height: 350,
  slots: ["background", "backgroundEnd", "mark", "accent"],
  presets: ICON_PRESETS,
  defaultPreset: "mono-black",
  defaultPadding: 0.06,
  note: "High-contrast tight crop tuned for 16×16 / 32×32 browser favicons and monochrome light/dark slots.",
};

const legacy: Artwork = {
  id: "lomi-legacy",
  brand: "lomi",
  name: "lomi. Legacy Mark",
  kind: "icon",
  source: "lomiafrica/core 07_BRAND_AND_MEDIA/Brand/sources/Legacy/logomark_black.svg (= lomi.brand.zip Legacy)",
  svg: legacySvg,
  width: 834,
  height: 834,
  slots: ["background", "backgroundEnd", "mark", "accent"],
  presets: ICON_PRESETS,
  defaultPreset: "mono-white",
  defaultPadding: 0.08,
  note: "Original 3-nested-L geometric logomark preserved verbatim from lomi.brand.zip.",
};

const wordmark: Artwork = {
  id: "lomi-wordmark",
  brand: "lomi",
  name: "lomi. wordmark",
  kind: "wordmark",
  source: "traced from lomiafrica/website public/company/lomi_d.webp (IoU 0.9986)",
  svg: wordmarkSvg,
  width: 2421,
  height: 902,
  slots: ["background", "backgroundEnd", "text", "accent"],
  presets: WORDMARK_PRESETS,
  defaultPreset: "production",
  note: "Letters use Text color; the trailing square period uses Accent color.",
};

const wordmarkTile: Artwork = {
  id: "lomi-wordmark-tile",
  brand: "lomi",
  name: "lomi. Wordmark Tile",
  kind: "wordmark",
  source: "lomiafrica/website public/logo.webp (1423×1423 white lomi. on #0F0F0F)",
  svg: wordmarkSvg,
  width: 2421,
  height: 902,
  slots: ["background", "backgroundEnd", "text", "accent"],
  presets: WORDMARK_PRESETS,
  defaultPreset: "production-dark",
  defaultPadding: 0.14,
  defaultSquare: true,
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
  slots: ["background", "backgroundEnd", "iconBg", "mark", "text", "accent"],
  presets: LOCKUP_PRESETS,
  defaultPreset: "production",
  lockup: { icon: "lomi-icon", wordmark: "lomi-wordmark", layout: "horizontal", iconTile: true },
};

const stacked: Artwork = {
  id: "lomi-stacked",
  brand: "lomi",
  name: "lomi. stacked lockup",
  kind: "lockup",
  source: "composed from lomi-icon and lomi-wordmark (vertical)",
  svg: "",
  width: 1024,
  height: 1024,
  slots: ["background", "backgroundEnd", "iconBg", "mark", "text", "accent"],
  presets: LOCKUP_PRESETS,
  defaultPreset: "dashboard-blue",
  lockup: { icon: "lomi-icon", wordmark: "lomi-wordmark", layout: "stacked", iconTile: true },
};

export const lomi: Brand = {
  id: "lomi",
  name: "lomi.",
  animationName: "Élan",
  artworks: [
    icon,
    appIcon,
    dashboardIcon,
    favicon,
    legacy,
    wordmark,
    wordmarkTile,
    lockup,
    stacked,
  ],
};
