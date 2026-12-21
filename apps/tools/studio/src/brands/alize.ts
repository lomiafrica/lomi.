import iconSvg from "./art/alize-icon.svg?raw";
import courantSvg from "./art/alize-courant.svg?raw";
import harmattanSvg from "./art/alize-harmattan.svg?raw";
import horizonSvg from "./art/alize-horizon.svg?raw";
import passageSvg from "./art/alize-passage.svg?raw";
import souffleSvg from "./art/alize-souffle.svg?raw";
import troisVentsSvg from "./art/alize-trois-vents.svg?raw";
import wordmarkSvg from "./art/alize-wordmark.svg?raw";
import type { Artwork, Brand, Preset, SlotKey } from "./types";

const PRESETS: Preset[] = [
  { id: "production", name: "Production Original", group: "Core", colors: { background: "#2A7660", backgroundMid: "#0F3D32", backgroundEnd: "#071A16", mark: "#F6F3EC", accent: "#E0B15A" } },
  { id: "pine", name: "Pine", group: "Core", colors: { background: "#1F6B58", backgroundMid: "#0F3D32", backgroundEnd: "#0A2A23", mark: "#F6F3EC", accent: "#E0B15A" } },
  { id: "paper", name: "Paper", group: "Light / Dark", colors: { background: "#F6F3EC", backgroundMid: "#EFEAE0", backgroundEnd: "#E7E1D4", mark: "#0F3D32", accent: "#C8A14A" } },
  { id: "night", name: "Night", group: "Light / Dark", colors: { background: "#071A16", backgroundMid: "#071A16", backgroundEnd: "#020807", mark: "#F6F3EC", accent: "#E0B15A" } },
  { id: "gold", name: "Gold", group: "Colorways", colors: { background: "#0F3D32", backgroundMid: "#0F3D32", backgroundEnd: "#0A2A23", mark: "#E0B15A", accent: "#F6F3EC" } },
  { id: "sand", name: "Sand", group: "Colorways", colors: { background: "#E8D5A3", backgroundMid: "#E8D5A3", backgroundEnd: "#C8A14A", mark: "#0F3D32", accent: "#0F3D32" } },
  { id: "ocean", name: "Ocean", group: "Colorways", colors: { background: "#1C7ED6", backgroundMid: "#1C7ED6", backgroundEnd: "#0D1C4C", mark: "#F6F3EC", accent: "#E0B15A" } },
  { id: "sunset", name: "Sunset", group: "Colorways", colors: { background: "#FF8A3D", backgroundMid: "#FF6700", backgroundEnd: "#C23B78", mark: "#FFF4E6", accent: "#FFF4E6" } },
  { id: "mono-black", name: "Monochrome Black", group: "Monochrome", colors: { background: "#000000", backgroundMid: "#000000", backgroundEnd: "#000000", mark: "#FFFFFF", accent: "#FFFFFF" }, gradient: false },
  { id: "mono-white", name: "Monochrome White", group: "Monochrome", colors: { background: "#FFFFFF", backgroundMid: "#FFFFFF", backgroundEnd: "#FFFFFF", mark: "#000000", accent: "#000000" }, gradient: false },
];

const LOCKUP_PRESETS: Preset[] = [
  { id: "paper-pine", name: "Paper + Pine Tile", group: "Core", colors: { background: "#F6F3EC", iconBg: "#0F3D32", mark: "#F6F3EC", text: "#0F3D32", accent: "#E0B15A" }, gradient: false },
  { id: "night-pine", name: "Night + Pine Tile", group: "Light / Dark", colors: { background: "#071A16", iconBg: "#0F3D32", mark: "#F6F3EC", text: "#F6F3EC", accent: "#E0B15A" }, gradient: false },
  { id: "mono-black", name: "Monochrome Black", group: "Monochrome", colors: { background: "#000000", iconBg: "#000000", mark: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF" }, gradient: false },
  { id: "mono-white", name: "Monochrome White", group: "Monochrome", colors: { background: "#FFFFFF", iconBg: "#FFFFFF", mark: "#000000", text: "#000000", accent: "#000000" }, gradient: false },
];

function candidate(id: string, name: string, svg: string, slots: SlotKey[], note?: string): Artwork {
  return {
    id: "alize-" + id,
    brand: "alize",
    name,
    kind: "icon",
    source: "lomiafrica/alize design/logo-candidates/" + id + "/icon.svg",
    svg,
    width: 1024,
    height: 1024,
    slots,
    presets: PRESETS,
    defaultPreset: id === "harmattan" ? "paper" : "pine",
    note,
  };
}

const icon: Artwork = {
  id: "alize-icon",
  brand: "alize",
  name: "Alizé app icon (Souffle ring)",
  kind: "icon",
  source: "lomiafrica/alize design/logo/alize-final.svg (matches App/Assets.xcassets/AppIcon.appiconset)",
  svg: iconSvg,
  width: 1024,
  height: 1024,
  slots: ["background", "backgroundMid", "backgroundEnd", "mark"],
  presets: PRESETS,
  defaultPreset: "production",
};

const wordmark: Artwork = {
  id: "alize-wordmark",
  brand: "alize",
  name: "Alizé wordmark",
  kind: "wordmark",
  source: "studio typography lockup for Alizé",
  svg: wordmarkSvg,
  width: 960,
  height: 320,
  slots: ["background", "backgroundEnd", "text", "accent"],
  presets: LOCKUP_PRESETS,
  defaultPreset: "paper-pine",
};

const lockup: Artwork = {
  id: "alize-lockup",
  brand: "alize",
  name: "Alizé icon + wordmark",
  kind: "lockup",
  source: "composed from alize-icon and alize-wordmark",
  svg: "",
  width: 1600,
  height: 512,
  slots: ["background", "backgroundEnd", "iconBg", "mark", "text", "accent"],
  presets: LOCKUP_PRESETS,
  defaultPreset: "paper-pine",
  lockup: { icon: "alize-icon", wordmark: "alize-wordmark", layout: "horizontal", iconTile: true },
};

export const alize: Brand = {
  id: "alize",
  name: "Alizé",
  animationName: "Souffle",
  artworks: [
    icon,
    candidate("souffle", "Souffle", souffleSvg, ["background", "backgroundMid", "backgroundEnd", "mark"]),
    candidate("trois-vents", "Trois vents", troisVentsSvg, ["background", "backgroundMid", "backgroundEnd", "mark"]),
    candidate("courant", "Courant", courantSvg, ["background", "backgroundMid", "backgroundEnd", "mark"]),
    candidate("passage", "Passage", passageSvg, ["background", "backgroundMid", "backgroundEnd", "mark", "accent"]),
    candidate("harmattan", "Harmattan", harmattanSvg, ["background", "backgroundMid", "backgroundEnd", "mark"]),
    candidate("horizon", "Horizon", horizonSvg, ["background", "backgroundMid", "backgroundEnd"], "Scene artwork: only the sky gradient is recolorable."),
    wordmark,
    lockup,
  ],
};
