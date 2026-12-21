import daySvg from "./art/nomad-day.svg?raw";
import nightSvg from "./art/nomad-night.svg?raw";
import desertDaySvg from "./art/nomad-desert-day.svg?raw";
import desertNightSvg from "./art/nomad-desert-night.svg?raw";
import type { Artwork, Brand, Preset } from "./types";

/**
 * Nomad logo colorways, from lomiafrica/nomad src/brand (AppLogo APP_ICONS, palette.ts).
 * The plate is assets/logo.svg (Logo Day) and assets/logo-night.svg (Logo Night):
 * a 1024 square, cream (#FFF4E6) ring of radius 330 with a 251 hole, ten 22px cuts.
 */
const PLATE_PRESETS: Preset[] = [
  { id: "logo-day", name: "Logo Day", group: "Core", colors: { background: "#FF8A3D", backgroundMid: "#FF6700", backgroundEnd: "#E25000", mark: "#FFF4E6" } },
  { id: "logo-night", name: "Logo Night", group: "Core", colors: { background: "#1C7ED6", backgroundEnd: "#5DB2EC", mark: "#FFF4E6" } },
  { id: "logo-sand", name: "Logo Sand", group: "Core", colors: { background: "#FF8A3D", backgroundMid: "#F6A35A", backgroundEnd: "#F6CC82", mark: "#FFF4E6" } },
  { id: "sky", name: "Sky", group: "Places", colors: { background: "#5DB2EC", backgroundEnd: "#A6D0EA", mark: "#FFF4E6" } },
  { id: "profound", name: "Profound", group: "Colorways", colors: { background: "#2563EB", backgroundEnd: "#1D3474", mark: "#FFF4E6" }, gradient: false },
  { id: "rose", name: "Rose", group: "Colorways", colors: { background: "#C23B78", backgroundEnd: "#7E1F4C", mark: "#FFF4E6" } },
  { id: "forest", name: "Forest", group: "Colorways", colors: { background: "#0F3D32", backgroundEnd: "#2A7660", mark: "#FFF4E6" } },
  { id: "logo-black", name: "Logo Black", group: "Monochrome", colors: { background: "#0A0A0B", mark: "#FFF4E6" }, gradient: false },
  { id: "logo-white", name: "Logo White", group: "Monochrome", colors: { background: "#FFFFFF", mark: "#0A0A0B" }, gradient: false },
];

const NIGHT_PRESETS: Preset[] = [
  PLATE_PRESETS[1]!,
  ...PLATE_PRESETS.filter((p) => p.id !== "logo-night"),
];

const plate: Artwork = {
  id: "nomad-day",
  brand: "nomad",
  name: "Nomad Logo Day",
  kind: "icon",
  source: "lomiafrica/nomad assets/logo.svg",
  svg: daySvg,
  width: 1024,
  height: 1024,
  slots: ["background", "backgroundMid", "backgroundEnd", "mark"],
  presets: PLATE_PRESETS,
  defaultPreset: "logo-day",
};

const night: Artwork = {
  id: "nomad-night",
  brand: "nomad",
  name: "Nomad Logo Night",
  kind: "icon",
  source: "lomiafrica/nomad assets/logo-night.svg",
  svg: nightSvg,
  width: 1024,
  height: 1024,
  slots: ["background", "backgroundEnd", "mark"],
  presets: NIGHT_PRESETS,
  defaultPreset: "logo-night",
};

const desertDay: Artwork = {
  id: "nomad-desert-day",
  brand: "nomad",
  name: "Nomad Desert Day",
  kind: "scene",
  source: "lomiafrica/nomad assets/desert-day.svg",
  svg: desertDaySvg,
  width: 1024,
  height: 1024,
  slots: [],
  presets: [{ id: "original", name: "Desert Day", group: "Places", colors: { background: "#1C7ED6", mark: "#FFF4E6" } }],
  defaultPreset: "original",
  fixedArt: true,
};

const desertNight: Artwork = {
  id: "nomad-desert-night",
  brand: "nomad",
  name: "Nomad Desert Night",
  kind: "scene",
  source: "lomiafrica/nomad assets/desert-night.svg",
  svg: desertNightSvg,
  width: 1024,
  height: 1024,
  slots: [],
  presets: [{ id: "original", name: "Desert Night", group: "Places", colors: { background: "#0D1C4C", mark: "#FFF4E6" } }],
  defaultPreset: "original",
  fixedArt: true,
};

export const nomad: Brand = {
  id: "nomad",
  name: "Nomad",
  artworks: [plate, night, desertDay, desertNight],
};
