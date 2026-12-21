/**
 * Souffle — the animated Alizé icon circle engine.
 *
 * Built directly on the exact 20-segment tilted elliptical ring geometry from
 * lomiafrica/alize (App/Theme.swift AlizeRingShape & design/logo/alize-final.svg):
 *   slots = 20, outerRadius = 382.98, innerRadius = 313.34,
 *   scaleX = 1.0512408088235292, scaleY = 0.6893382352941176, tilt = -12 deg.
 */

export const SOUFFLE_NAME = "Souffle";
export const SOUFFLE_TAGLINE = "West African trade wind — the animated Alizé ring";

export const SOUFFLE_GEOMETRY = {
  slots: 20,
  outerRadius: 382.98,
  innerRadius: 313.34,
  halfSectorDeg: 8.865,
  scaleX: 1.0512408088235292,
  scaleY: 0.6893382352941176,
  tiltDeg: -12,
} as const;

export const SOUFFLE_MOODS = [
  "breeze",
  "gust",
  "harmattan",
  "calm",
  "current",
  "converge",
  "ripple",
  "orbit",
  "bloom",
  "still",
] as const;

export type SouffleMood = (typeof SOUFFLE_MOODS)[number];

export type SouffleBeat = { mood: SouffleMood; ms?: number };

export const SOUFFLE_PLAYS = {
  tradeWind: [
    { mood: "calm", ms: 1300 },
    { mood: "breeze", ms: 1800 },
    { mood: "gust", ms: 1500 },
    { mood: "breeze" },
  ],
  transfer: [
    { mood: "orbit", ms: 1500 },
    { mood: "current", ms: 1600 },
    { mood: "converge", ms: 1300 },
    { mood: "bloom" },
  ],
  swirl: [
    { mood: "ripple", ms: 1600 },
    { mood: "gust", ms: 1400 },
    { mood: "calm" },
  ],
  settle: [
    { mood: "harmattan", ms: 1600 },
    { mood: "converge", ms: 1400 },
    { mood: "still" },
  ],
  welcome: [
    { mood: "bloom", ms: 1500 },
    { mood: "breeze" },
  ],
} as const satisfies Record<string, readonly SouffleBeat[]>;

export type SoufflePlayName = keyof typeof SOUFFLE_PLAYS;
export const SOUFFLE_PLAY_NAMES = Object.keys(SOUFFLE_PLAYS) as SoufflePlayName[];

export type SouffleSegment = {
  index: number;
  startAngle: number;
  endAngle: number;
  innerR: number;
  outerR: number;
  opacity: number;
  accentMix: boolean;
};

export type SouffleFrame = {
  tiltDeg: number;
  scaleX: number;
  scaleY: number;
  segments: SouffleSegment[];
};

const DEG = Math.PI / 180;
const SLOT_RAD = (Math.PI * 2) / SOUFFLE_GEOMETRY.slots;

/** Deterministic frame sampler for Souffle at time `t` (seconds). */
export function sampleSouffle(mood: SouffleMood, t: number): SouffleFrame {
  const { slots, outerRadius, innerRadius, halfSectorDeg, scaleX, scaleY, tiltDeg } = SOUFFLE_GEOMETRY;
  const baseHalf = halfSectorDeg * DEG;
  const segments: SouffleSegment[] = [];
  let frameTilt = tiltDeg;
  let frameSx = scaleX;
  let frameSy = scaleY;

  for (let i = 0; i < slots; i += 1) {
    const baseAngle = -Math.PI / 2 + i * SLOT_RAD;
    let angle = baseAngle;
    let half = baseHalf;
    let rOut = outerRadius;
    let rIn = innerRadius;
    let opacity = 1;
    let accentMix = false;

    switch (mood) {
      case "still":
        break;
      case "breeze": {
        const w = Math.sin(t * 2.4 - i * 0.45);
        rOut = outerRadius + w * 14;
        rIn = innerRadius + w * 10;
        half = baseHalf * (0.86 + 0.14 * (0.5 + 0.5 * w));
        opacity = 0.78 + 0.22 * (0.5 + 0.5 * w);
        frameTilt = tiltDeg + Math.sin(t * 1.1) * 2.5;
        break;
      }
      case "gust": {
        const w = Math.sin(t * 4.5 - i * 0.62);
        const dir = Math.cos(baseAngle);
        rOut = outerRadius + w * 24 + dir * 18 * Math.sin(t * 2.2);
        rIn = innerRadius + w * 14;
        half = baseHalf * (0.68 + 0.3 * (0.5 + 0.5 * w));
        opacity = 0.65 + 0.35 * (0.5 + 0.5 * w);
        frameTilt = tiltDeg - 4 + Math.sin(t * 2.2) * 5;
        accentMix = w > 0.78;
        break;
      }
      case "harmattan": {
        const odd = i % 2 === 0 ? 1 : -1;
        const shimmer = Math.sin(t * 3.1 + i * 0.9);
        rOut = outerRadius + odd * shimmer * 16;
        rIn = innerRadius - odd * shimmer * 8;
        half = baseHalf * (0.78 + 0.18 * (0.5 + 0.5 * shimmer));
        opacity = 0.6 + 0.4 * (0.5 + 0.5 * shimmer);
        accentMix = odd > 0 && shimmer > 0.5;
        break;
      }
      case "calm": {
        const breath = Math.sin(t * 1.4);
        rOut = outerRadius + breath * 14;
        rIn = innerRadius + breath * 8;
        opacity = 0.88 + 0.12 * breath;
        break;
      }
      case "current": {
        angle = baseAngle + t * 0.9;
        const crest = Math.sin(i * 0.63 - t * 3.6);
        rOut = outerRadius + crest * 12;
        half = baseHalf * (0.72 + 0.24 * (0.5 + 0.5 * crest));
        opacity = 0.55 + 0.45 * (0.5 + 0.5 * crest);
        accentMix = crest > 0.7;
        break;
      }
      case "converge": {
        const pull = 0.5 + 0.5 * Math.sin(t * 2.6);
        rOut = outerRadius - pull * 42;
        rIn = innerRadius - pull * 48;
        half = baseHalf * (0.94 + pull * 0.05);
        opacity = 0.85 + 0.15 * pull;
        frameSx = scaleX * (1 - pull * 0.06);
        frameSy = scaleY * (1 + pull * 0.08);
        break;
      }
      case "ripple": {
        const wave = Math.sin(t * 3.8 - i * (Math.PI / 5));
        rOut = outerRadius + wave * 24;
        rIn = innerRadius + wave * 18;
        opacity = 0.7 + 0.3 * (0.5 + 0.5 * wave);
        accentMix = wave > 0.8;
        break;
      }
      case "orbit": {
        const head = ((t * 1.4) % 1) * slots;
        const dist = ((i - head) % slots + slots) % slots;
        const tail = Math.exp(-dist * 0.35);
        angle = baseAngle + t * 0.45;
        rOut = outerRadius + tail * 18;
        rIn = innerRadius - tail * 6;
        half = baseHalf * (0.62 + 0.36 * tail);
        opacity = 0.22 + 0.78 * tail;
        accentMix = tail > 0.7;
        break;
      }
      case "bloom": {
        const burst = Math.abs(Math.sin(t * 2.5));
        rOut = outerRadius + burst * 34;
        rIn = innerRadius + burst * 14;
        half = baseHalf * (0.82 + 0.16 * burst);
        opacity = 0.82 + 0.18 * burst;
        accentMix = i % 5 === 0 && burst > 0.5;
        break;
      }
    }

    segments.push({
      index: i,
      startAngle: angle - half,
      endAngle: angle + half,
      innerR: rIn,
      outerR: rOut,
      opacity: Math.max(0.05, Math.min(1, opacity)),
      accentMix,
    });
  }

  return { tiltDeg: frameTilt, scaleX: frameSx, scaleY: frameSy, segments };
}

/** SVG path for one annular sector segment. */
export function souffleSegmentPath(seg: SouffleSegment): string {
  const f = (n: number) => n.toFixed(2);
  const { startAngle: a0, endAngle: a1, outerR: ro, innerR: ri } = seg;
  const x0 = Math.cos(a0) * ro;
  const y0 = Math.sin(a0) * ro;
  const x1 = Math.cos(a1) * ro;
  const y1 = Math.sin(a1) * ro;
  const x2 = Math.cos(a1) * ri;
  const y2 = Math.sin(a1) * ri;
  const x3 = Math.cos(a0) * ri;
  const y3 = Math.sin(a0) * ri;
  return `M${f(x0)} ${f(y0)}A${f(ro)} ${f(ro)} 0 0 1 ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${f(ri)} ${f(ri)} 0 0 0 ${f(x3)} ${f(y3)}Z`;
}

export type SouffleColors = {
  background: string | null;
  backgroundEnd?: string;
  mark: string;
  accent: string;
};

/** Render any Souffle frame into a clean standalone 1024×1024 SVG string. */
export function renderSouffleSvg(frame: SouffleFrame, colors: SouffleColors): string {
  const defs =
    colors.background && colors.backgroundEnd && colors.backgroundEnd !== colors.background
      ? `<defs><radialGradient id="souffle-well" cx="200" cy="160" r="980" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${colors.background}"/><stop offset="1" stop-color="${colors.backgroundEnd}"/></radialGradient></defs>`
      : "";
  const bg = colors.background
    ? `<rect width="1024" height="1024" fill="${defs ? "url(#souffle-well)" : colors.background}"/>`
    : "";
  const paths = frame.segments
    .map(
      (seg) =>
        `<path d="${souffleSegmentPath(seg)}" fill="${seg.accentMix ? colors.accent : colors.mark}" fill-opacity="${seg.opacity.toFixed(3)}"/>`,
    )
    .join("");
  const t = `translate(512 512) rotate(${frame.tiltDeg.toFixed(2)}) scale(${frame.scaleX.toFixed(6)} ${frame.scaleY.toFixed(6)})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}${bg}<g transform="${t}">${paths}</g></svg>\n`;
}
