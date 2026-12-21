/**
 * Élan — the animated lomi. icon engine.
 *
 * Uses the exact 3 production vector paths of lomi. (orb, left wing, right wing)
 * in their original 350×350 coordinate space, animating lift, wing cadence,
 * orb float, and payment halo across 10 moods and 5 named plays.
 */

export const ELAN_NAME = "Élan";
export const ELAN_TAGLINE = "Upward momentum — the animated lomi. mark";

export const LOMI_PATHS = {
  orb: "M 76.451886 40.129329 C 76.451886 61.739860 59.561406 79.258658 38.725943 79.258658 C 17.890480 79.258658 1.000000 61.739860 1.000000 40.129329 C 1.000000 18.518797 17.890480 1.000000 38.725943 1.000000 C 59.561406 1.000000 76.451886 18.518797 76.451886 40.129329 Z",
  leftWing: "M 1.000000 247.767941 C 185.678075 247.767941 170.416661 54.598525 112.081631 1.000000 C 112.081631 12.497855 114.070642 22.571376 114.568534 32.383379 C 116.311152 66.725364 106.718662 108.349694 85.388871 135.389691 C 49.968109 180.292880 1.000000 181.299717 1.000000 247.767941 Z",
  rightWing: "M 126.174077 268.403587 L 156.016903 268.403587 C 156.016903 267.771017 155.919209 268.075009 156.845871 267.543769 C 156.845871 205.796401 116.544558 199.209293 86.549395 161.184196 C 59.496991 126.889580 69.435117 75.288442 30.842826 26.364649 C 22.754641 16.111184 11.927397 9.896729 1.000000 1.000000 C 30.722435 64.376833 8.897816 100.325036 11.776576 157.057078 C 14.898664 218.584422 64.366001 267.543769 126.174077 268.403587 Z",
} as const;

export const ELAN_MOODS = [
  "idle",
  "pulse",
  "syncing",
  "thinking",
  "receiving",
  "sending",
  "success",
  "alert",
  "soar",
  "sleep",
] as const;

export type ElanMood = (typeof ELAN_MOODS)[number];

export type ElanBeat = { mood: ElanMood; ms?: number };

export const ELAN_PLAYS = {
  payment: [
    { mood: "syncing", ms: 1400 },
    { mood: "receiving", ms: 1300 },
    { mood: "success", ms: 1600 },
    { mood: "idle" },
  ],
  payout: [
    { mood: "thinking", ms: 1200 },
    { mood: "sending", ms: 1400 },
    { mood: "success", ms: 1500 },
    { mood: "idle" },
  ],
  greet: [
    { mood: "soar", ms: 1500 },
    { mood: "pulse", ms: 1400 },
    { mood: "idle" },
  ],
  processing: [
    { mood: "thinking", ms: 1300 },
    { mood: "syncing", ms: 1500 },
    { mood: "pulse", ms: 1400 },
    { mood: "idle" },
  ],
  celebrate: [
    { mood: "soar", ms: 1200 },
    { mood: "success", ms: 1600 },
    { mood: "pulse", ms: 1200 },
    { mood: "idle" },
  ],
} as const satisfies Record<string, readonly ElanBeat[]>;

export type ElanPlayName = keyof typeof ELAN_PLAYS;
export const ELAN_PLAY_NAMES = Object.keys(ELAN_PLAYS) as ElanPlayName[];

export type ElanFrame = {
  orbDy: number;
  orbScale: number;
  orbOpacity: number;
  leftRotate: number;
  rightRotate: number;
  leftOpacity: number;
  rightOpacity: number;
  bodyDy: number;
  bodyScale: number;
  haloRadius: number;
  haloOpacity: number;
};

/** Deterministic frame sampler for Élan at time `t` (seconds). */
export function sampleElan(mood: ElanMood, t: number): ElanFrame {
  const s = (f: number, p = 0) => Math.sin(t * f + p);
  const c = (f: number, p = 0) => Math.cos(t * f + p);

  switch (mood) {
    case "idle":
      return {
        orbDy: s(2.1) * 6,
        orbScale: 1 + s(2.1, 0.6) * 0.04,
        orbOpacity: 1,
        leftRotate: s(2.1) * 2.5,
        rightRotate: -s(2.1) * 2.5,
        leftOpacity: 1,
        rightOpacity: 1,
        bodyDy: s(2.1, -0.4) * 2.5,
        bodyScale: 1,
        haloRadius: 0,
        haloOpacity: 0,
      };
    case "pulse": {
      const wave = (t * 0.85) % 1;
      const beat = Math.exp(-wave * 4.5);
      return {
        orbDy: beat * 10,
        orbScale: 1 + beat * 0.14,
        orbOpacity: 1,
        leftRotate: beat * 6,
        rightRotate: -beat * 6,
        leftOpacity: 1,
        rightOpacity: 1,
        bodyDy: beat * 4,
        bodyScale: 1 + beat * 0.03,
        haloRadius: 42 + wave * 68,
        haloOpacity: (1 - wave) * 0.55,
      };
    }
    case "syncing":
      return {
        orbDy: s(4.2) * 8,
        orbScale: 1 + c(4.2) * 0.06,
        orbOpacity: 0.85 + 0.15 * s(4.2),
        leftRotate: s(4.2) * 7,
        rightRotate: s(4.2, Math.PI * 0.5) * 7,
        leftOpacity: 0.72 + 0.28 * (0.5 + 0.5 * s(4.2)),
        rightOpacity: 0.72 + 0.28 * (0.5 + 0.5 * s(4.2, Math.PI)),
        bodyDy: 0,
        bodyScale: 1,
        haloRadius: 50 + Math.abs(s(2.1)) * 22,
        haloOpacity: 0.3,
      };
    case "thinking":
      return {
        orbDy: s(1.7) * 9,
        orbScale: 0.96 + 0.06 * (0.5 + 0.5 * c(1.7)),
        orbOpacity: 0.92,
        leftRotate: 3 + s(1.7) * 4,
        rightRotate: 3 + s(1.7, 0.9) * 4,
        leftOpacity: 0.88,
        rightOpacity: 0.88,
        bodyDy: s(1.7, 1) * 3,
        bodyScale: 0.98,
        haloRadius: 0,
        haloOpacity: 0,
      };
    case "receiving": {
      const p = 0.5 + 0.5 * s(3.2);
      return {
        orbDy: -10 + p * 8,
        orbScale: 1.06 + p * 0.12,
        orbOpacity: 1,
        leftRotate: -6 + p * 4,
        rightRotate: 6 - p * 4,
        leftOpacity: 1,
        rightOpacity: 1,
        bodyDy: -4 + p * 4,
        bodyScale: 1 + p * 0.03,
        haloRadius: 96 - p * 48,
        haloOpacity: p * 0.45,
      };
    }
    case "sending": {
      const p = (t * 0.9) % 1;
      const lift = Math.sin(p * Math.PI);
      return {
        orbDy: lift * 22,
        orbScale: 1 + lift * 0.1,
        orbOpacity: 1 - p * 0.15,
        leftRotate: lift * 12,
        rightRotate: -lift * 12,
        leftOpacity: 1,
        rightOpacity: 1,
        bodyDy: lift * 10,
        bodyScale: 1 + lift * 0.04,
        haloRadius: 46 + p * 56,
        haloOpacity: (1 - p) * 0.4,
      };
    }
    case "success": {
      const hop = Math.abs(s(3.4));
      return {
        orbDy: hop * 16,
        orbScale: 1.05 + hop * 0.12,
        orbOpacity: 1,
        leftRotate: 5 + hop * 9,
        rightRotate: -5 - hop * 9,
        leftOpacity: 1,
        rightOpacity: 1,
        bodyDy: hop * 8,
        bodyScale: 1.02 + hop * 0.04,
        haloRadius: 56 + hop * 36,
        haloOpacity: 0.45 * (1 - hop * 0.5),
      };
    }
    case "alert": {
      const shiver = s(18) * Math.exp(-((t % 1.2) * 3.5));
      return {
        orbDy: Math.abs(s(6)) * 6,
        orbScale: 1.08 + Math.abs(s(6)) * 0.1,
        orbOpacity: 1,
        leftRotate: shiver * 9,
        rightRotate: shiver * 9,
        leftOpacity: 1,
        rightOpacity: 1,
        bodyDy: 0,
        bodyScale: 1,
        haloRadius: 60 + Math.abs(s(6)) * 20,
        haloOpacity: 0.5,
      };
    }
    case "soar":
      return {
        orbDy: 10 + s(2.6) * 7,
        orbScale: 1.04,
        orbOpacity: 1,
        leftRotate: 10 + s(2.6) * 5,
        rightRotate: -10 - s(2.6) * 5,
        leftOpacity: 1,
        rightOpacity: 1,
        bodyDy: 8 + s(2.6, 0.4) * 5,
        bodyScale: 1.03,
        haloRadius: 0,
        haloOpacity: 0,
      };
    case "sleep":
      return {
        orbDy: -10 + s(1.0) * 2.5,
        orbScale: 0.92,
        orbOpacity: 0.65 + 0.1 * s(1.0),
        leftRotate: -6 + s(1.0) * 1.2,
        rightRotate: 6 - s(1.0) * 1.2,
        leftOpacity: 0.7,
        rightOpacity: 0.7,
        bodyDy: -6,
        bodyScale: 0.95,
        haloRadius: 0,
        haloOpacity: 0,
      };
  }
}

export type ElanColors = {
  background: string | null;
  mark: string;
  accent: string;
};

/** Render any Élan frame into a clean standalone SVG string. */
export function renderElanSvg(frame: ElanFrame, colors: ElanColors): string {
  const f = (n: number) => Number(n.toFixed(3)).toString();
  const bg = colors.background
    ? `<rect width="350" height="350" fill="${colors.background}"/>`
    : "";
  const halo =
    frame.haloOpacity > 0.01 && frame.haloRadius > 0
      ? `<circle cx="175" cy="${f(291.7 + frame.orbDy)}" r="${f(frame.haloRadius)}" fill="none" stroke="${colors.accent}" stroke-width="4" stroke-opacity="${f(frame.haloOpacity)}"/>`
      : "";
  const bodyT = `translate(175 ${f(175 + frame.bodyDy)}) scale(${f(frame.bodyScale)}) translate(-175 -175)`;
  const orbT = `translate(175 ${f(291.7 + frame.orbDy)}) scale(${f(frame.orbScale)}) translate(-175 -291.7) translate(136.274051,251.587207)`;
  const leftT = `translate(130 60) rotate(${f(frame.leftRotate)}) translate(-130 -60) translate(18.154129,18.154136)`;
  const rightT = `translate(185 60) rotate(${f(frame.rightRotate)}) translate(-185 -60) translate(174.000000,23.313047)`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 350 350">` +
    bg +
    `<g transform="scale(1,-1) translate(0,-350)">` +
    `<g transform="${bodyT}">` +
    halo +
    `<path d="${LOMI_PATHS.orb}" transform="${orbT}" fill="${colors.accent}" fill-opacity="${f(frame.orbOpacity)}"/>` +
    `<path d="${LOMI_PATHS.leftWing}" transform="${leftT}" fill="${colors.mark}" fill-opacity="${f(frame.leftOpacity)}"/>` +
    `<path d="${LOMI_PATHS.rightWing}" transform="${rightT}" fill="${colors.mark}" fill-opacity="${f(frame.rightOpacity)}"/>` +
    `</g></g></svg>\n`
  );
}
