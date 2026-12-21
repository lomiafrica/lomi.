/**
 * Ring: one band of broken light. Each mood is a layout of glyph pieces plus
 * a motion. Changing mood flips the pieces one after another, clockwise from
 * the top, like dominoes. Pure math, shared by `NomadMark` and the icon script.
 */

export const RING_SLOTS = 20;
const RING_FLIP = 0.24;
const RING_DOMINO = 0.032;
const RING_BLEND = 0.6;
export const RING_TOP = -Math.PI / 2;
export const RING_SLOT = (Math.PI * 2) / RING_SLOTS;
/** Ring radius and band, as fractions of the drawing size. */
export const RING_RADIUS = 0.34;
export const RING_BAND = 0.2;
export const RING_BAND_SMALL = 0.26;

/** Which thirds of a piece's inner edge are lit. */
export const GLYPH = {
  full: 0b111,
  gate: 0b101,
  tee: 0b010,
  ell: 0b110,
  jay: 0b011,
  bar: 0,
} as const;
const MIXED_GLYPHS = [
  GLYPH.gate,
  GLYPH.gate,
  GLYPH.full,
  GLYPH.tee,
  GLYPH.ell,
  GLYPH.jay,
];

type Random = () => number;

type PieceInfo = { i: number; a: number; rel: number; order: number };

type MoodBase = {
  /** Seconds since the ring started. */
  T: number;
  /** Seconds since this mood started. */
  t: number;
  look: number | null;
  focus?: number;
  ha?: number;
};

type PieceLook = { light?: number; out?: number; thick?: number };
type RingSilhouette = {
  dx?: number;
  dy?: number;
  sx?: number;
  sy?: number;
  scale?: number;
};

type RingControl = {
  random: Random;
  step: number;
  T: number;
  memo: number | null;
  reflip(index: number, delay?: number): void;
  indexAt(angle: number): number;
};

type Mood = {
  spin: number | ((base: MoodBase) => number);
  glow: number;
  gap: number;
  layout(piece: PieceInfo, random: Random): [boolean, number, number];
  prepare?(base: MoodBase): void;
  piece?(p: MoodBase & PieceInfo): PieceLook;
  ring?(p: MoodBase): RingSilhouette;
  tick?(ring: RingControl): void;
};

export function angleGap(a: number, b: number): number {
  const full = Math.PI * 2;
  return ((((a - b + Math.PI) % full) + full) % full) - Math.PI;
}

function pick<T>(list: readonly T[], random: Random): T {
  const index = Math.floor(random() * list.length);
  const item = list[index];
  if (item !== undefined) return item;
  // SAFETY: Callers pass a non-empty list, so the first slot is present.
  return list[0] as T;
}

function bump(x: number, width: number): number {
  return Math.exp(-(x * x) / width);
}

function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

function syllables(time: number): number {
  const word = 0.5 + 0.5 * Math.sin(time * 1.7);
  const syllable = Math.max(0, Math.sin(time * 10.5)) ** 0.6;
  const pause = Math.sin(time * 0.63) > -0.55 ? 1 : 0.15;
  return Math.min(1, syllable * (0.35 + 0.65 * word)) * pause;
}

function heartbeat(time: number): number {
  const beat = time % 1.4;
  return bump(beat - 0.1, 0.0036) + 0.7 * bump(beat - 0.32, 0.005);
}

const mixedLayout = (
  _piece: PieceInfo,
  random: Random,
): [boolean, number, number] => [
  random() < 0.86,
  0.7 + random() * 0.3,
  pick(MIXED_GLYPHS, random),
];

const RING_MOODS = {
  idle: {
    spin: 0.12,
    glow: 0.95,
    gap: 0.18,
    layout: mixedLayout,
    piece: (p) => ({ light: 0.8 + 0.2 * Math.sin(p.T * 1.1 - p.i * 0.5) }),
  },
  waking: {
    spin: 0.05,
    glow: 1,
    gap: 0.18,
    layout: (_piece, random) => [
      true,
      0.75 + random() * 0.25,
      pick(MIXED_GLYPHS, random),
    ],
    piece: (p) => {
      const front = p.t * 0.8 - p.order;
      return {
        light:
          Math.min(1, Math.max(0, front * 5)) *
          (0.85 + 0.9 * bump(front, 0.01)),
      };
    },
    ring: (p) => ({ scale: 0.9 + 0.1 * Math.min(1, p.t / 1.4) }),
  },
  listening: {
    spin: 0,
    glow: 1.05,
    gap: 0.14,
    layout: () => [true, 0.92, GLYPH.full],
    piece: (p) => {
      const level =
        syllables(p.T * 0.9 + 1.3) *
        (0.4 + 0.6 * Math.abs(Math.sin(p.T * 6.1 + Math.abs(p.rel) * 2.3)));
      return {
        light: 0.75 + 0.45 * level,
        thick: 0.55 + 0.95 * level,
        out: -0.02 * level,
      };
    },
  },
  speaking: {
    spin: 0.06,
    glow: 1.05,
    gap: 0.16,
    layout: (piece) => [true, 0.9, piece.i % 2 === 0 ? GLYPH.full : GLYPH.gate],
    piece: (p) => {
      const voice = syllables(p.T);
      return {
        light: 0.7 + 0.55 * voice,
        thick: 1 + 0.25 * voice,
        out: 0.05 * voice,
      };
    },
  },
  thinking: {
    spin: 0.9,
    glow: 1,
    gap: 0.2,
    layout: (_piece, random) => [
      random() < 0.7,
      0.6 + random() * 0.4,
      pick([GLYPH.tee, GLYPH.bar, GLYPH.gate], random),
    ],
    piece: (p) => {
      let head = 0;
      for (let comet = 0; comet < 3; comet += 1) {
        const gap = angleGap(p.a, p.T * 2.6 + (comet * Math.PI * 2) / 3);
        head = Math.max(head, bump(gap, gap < 0 ? 0.5 : 0.06));
      }
      return { light: 0.22 + 1.05 * head, thick: 0.8 + 0.35 * head };
    },
    tick: (ring) => {
      if (ring.random() < ring.step * 2.5) {
        ring.reflip(Math.floor(ring.random() * RING_SLOTS));
      }
    },
  },
  working: {
    spin: 0.3,
    glow: 0.92,
    gap: 0.18,
    layout: (_piece, random) => [
      random() < 0.9,
      0.7 + random() * 0.3,
      pick(MIXED_GLYPHS, random),
    ],
    piece: (p) => {
      const near = bump(angleGap(p.a, p.T * 4.4), 0.12);
      return {
        light: 0.42 + 0.95 * near,
        thick: 1 + 0.25 * near,
        out: 0.04 * near,
      };
    },
    tick: (ring) => {
      const index = ring.indexAt(ring.T * 4.4);
      if (index === ring.memo) return;
      if (ring.memo != null) ring.reflip(ring.memo);
      ring.memo = index;
    },
  },
  waiting: {
    spin: 0,
    glow: 0.95,
    gap: 0.18,
    layout: (piece) => [
      Math.abs(piece.rel) > RING_SLOT * 1.6,
      0.85,
      GLYPH.gate,
    ],
    piece: (p) => ({
      light:
        Math.abs(p.rel) < RING_SLOT * 3.8 ? 0.55 + 0.9 * heartbeat(p.T) : 0.5,
    }),
  },
  done: {
    spin: 0,
    glow: 1.12,
    gap: 0.015,
    layout: () => [true, 1, GLYPH.full],
    piece: (p) => ({
      light: 0.95 + 0.7 * bump(p.t * 1.3 - p.order - 0.4, 0.012),
    }),
  },
  error: {
    spin: 0,
    glow: 0.8,
    gap: 0.3,
    layout: (piece, random) => [
      Math.abs(piece.rel) < Math.PI * 0.78 && random() < 0.85,
      0.5 + random() * 0.4,
      pick([GLYPH.ell, GLYPH.jay, GLYPH.tee], random),
    ],
    piece: (p) => ({
      light:
        0.62 -
        (p.i % 5 === 2 ? 0.35 * Math.max(0, Math.sin(p.T * 23 + p.i * 7)) : 0),
      out: -0.015,
    }),
    ring: (p) => ({
      dx: 0.05 * Math.sin(p.t * 38) * Math.exp(-p.t * 3),
      dy: 0.015,
    }),
  },
  sleeping: {
    spin: 0,
    glow: 0.34,
    gap: 0.22,
    layout: (piece, random) => [
      Math.abs(piece.rel) > Math.PI * 0.55 || random() < 0.15,
      0.55 + random() * 0.3,
      GLYPH.bar,
    ],
    piece: (p) => {
      const breath = 0.5 + 0.5 * Math.sin(p.T * 1.25);
      return { light: 0.5 + 0.5 * breath, out: -0.012 * breath };
    },
    ring: () => ({ scale: 0.92 }),
  },
  curious: {
    spin: 0.04,
    glow: 1,
    gap: 0.18,
    layout: mixedLayout,
    prepare: (p) => {
      p.focus =
        p.look ??
        RING_TOP + 0.9 * Math.sin(p.T * 0.55) + 0.4 * Math.sin(p.T * 1.3);
    },
    piece: (p) => {
      const focus = p.focus ?? RING_TOP;
      const facing = Math.cos(angleGap(p.a, focus));
      const perk = bump((p.T % 2.6) - 0.2, 0.004) * Math.max(0, facing);
      return {
        light: 0.6 + 0.45 * facing + 0.6 * perk,
        thick: 1 + 0.35 * Math.max(0, facing),
        out: 0.04 * facing,
      };
    },
    ring: (p) => {
      const focus = p.focus ?? RING_TOP;
      return { dx: Math.cos(focus) * 0.04, dy: Math.sin(focus) * 0.04 };
    },
  },
  happy: {
    spin: 0.3,
    glow: 1.12,
    gap: 0.16,
    layout: (piece) => [
      true,
      0.88,
      piece.i % 2 === 0 ? GLYPH.gate : GLYPH.full,
    ],
    piece: (p) => {
      const wave = Math.sin(p.T * 3 - p.i * ((Math.PI * 4) / RING_SLOTS));
      return { light: 0.92 + 0.2 * wave, out: 0.035 * wave };
    },
    ring: (p) => ({ dy: -0.02 * Math.abs(Math.sin(p.T * 2.2)) }),
  },
  playful: {
    spin: (p) => 1.1 * Math.sin(p.T * 1.6),
    glow: 1.05,
    gap: 0.2,
    layout: (piece) => [true, 0.8, piece.i % 2 === 0 ? GLYPH.gate : GLYPH.tee],
    piece: (p) => {
      const hop = Math.sin(p.T * 5) * (p.i % 2 === 0 ? 1 : -1);
      return { light: 0.85 + 0.25 * hop, out: 0.05 * hop };
    },
    tick: (ring) => {
      if (ring.random() >= ring.step * 0.7) return;
      const from = Math.floor(ring.random() * RING_SLOTS);
      for (let run = 0; run < 4; run += 1) {
        ring.reflip((from + run) % RING_SLOTS, run * RING_DOMINO * 1.5);
      }
    },
  },
  excited: {
    spin: 1.4,
    glow: 1.15,
    gap: 0.14,
    layout: (piece) => [
      true,
      0.92,
      piece.i % 3 === 0 ? GLYPH.gate : GLYPH.full,
    ],
    piece: (p) => ({
      light: 0.9 + 0.3 * Math.sin(p.T * 8 + p.i * 0.9),
      out: 0.04 * Math.sin(p.T * 14 + p.i * 1.7),
      thick: 1 + 0.2 * Math.sin(p.T * 9 + p.i),
    }),
    ring: (p) => ({ scale: 1 + 0.02 * Math.sin(p.T * 9) }),
  },
  proud: {
    spin: 0,
    glow: 1.08,
    gap: 0.08,
    layout: () => [true, 1, GLYPH.full],
    piece: (p) => {
      const shine = -Math.PI * 1.15 + ((p.T % 2.8) / 2.8) * Math.PI * 1.3;
      return { light: 0.85 + 0.6 * bump(angleGap(p.a, shine), 0.05) };
    },
    ring: () => ({ scale: 1.06 }),
  },
  laughing: {
    spin: 0.1,
    glow: 1.1,
    gap: 0.16,
    layout: () => [true, 0.86, GLYPH.gate],
    prepare: (p) => {
      const cycle = p.T % 2.2;
      p.ha = cycle < 1 ? Math.abs(Math.sin(cycle * Math.PI * 4)) : 0;
    },
    piece: (p) => {
      const ha = p.ha ?? 0;
      return { light: 0.9 + 0.35 * ha, thick: 1 + 0.2 * ha };
    },
    ring: (p) => {
      const ha = p.ha ?? 0;
      return { dy: -0.06 * ha, sx: 1 + 0.05 * ha, sy: 1 - 0.07 * ha };
    },
  },
  shy: {
    spin: 0.02,
    glow: 0.62,
    gap: 0.24,
    layout: (piece, random) => [
      true,
      Math.cos(angleGap(piece.a, 0)) < 0.35 ? 0.65 + random() * 0.25 : 0.3,
      GLYPH.bar,
    ],
    piece: (p) => {
      const away = (1 - Math.cos(angleGap(p.a, 0))) / 2;
      const peek = bump((p.T % 3.2) - 2.6, 0.02) * (1 - away);
      return {
        light: 0.35 + 0.5 * away + 0.9 * peek,
        thick: 0.7 + 0.3 * away,
      };
    },
    ring: () => ({ scale: 0.86, dx: -0.04 }),
  },
  celebrate: {
    spin: 0.6,
    glow: 1.2,
    gap: 0.14,
    layout: (piece) => [true, 0.9, piece.i % 2 === 0 ? GLYPH.full : GLYPH.gate],
    piece: (p) => {
      const local = (p.T % 1.6) - p.order * 0.5;
      const burst =
        local > 0 && local < 0.45 ? Math.sin((Math.PI * local) / 0.45) : 0;
      return {
        light: 0.9 + 0.8 * burst,
        out: 0.12 * burst,
        thick: 1 - 0.25 * burst,
      };
    },
  },
  /** The ring stays. A bright arc travels it. Loading. */
  spinner: {
    spin: 2.2,
    glow: 1.05,
    gap: 0.08,
    layout: () => [true, 0.96, GLYPH.full],
    piece: (p) => {
      const head = RING_TOP + p.T * 2.6;
      const behind = angleGap(head, p.a);
      const trail = behind > 0 && behind < 1.35 ? 1 - behind / 1.35 : 0;
      return { light: 0.16 + 0.9 * trail, thick: 0.62 + 0.38 * trail };
    },
  },
  /** The ring fills from the top, then starts again. A known wait. */
  progress: {
    spin: 0,
    glow: 1,
    gap: 0.08,
    layout: () => [true, 1, GLYPH.full],
    piece: (p) => {
      const fill = (p.T % 2.6) / 2.6;
      const on = p.order <= fill;
      return { light: on ? 1 : 0.14, thick: on ? 1 : 0.72 };
    },
  },
  /** The whole ring breathes. A live connection. */
  pulse: {
    spin: 0.15,
    glow: 1,
    gap: 0.1,
    layout: () => [true, 1, GLYPH.full],
    piece: (p) => {
      const beat = 0.5 + 0.5 * Math.sin(p.T * 3.2);
      return { light: 0.45 + 0.55 * beat, thick: 0.85 + 0.2 * beat };
    },
    ring: (p) => {
      const beat = 0.5 + 0.5 * Math.sin(p.T * 3.2);
      return { scale: 0.94 + 0.08 * beat };
    },
  },
  /** One bright piece runs a lap. Something was sent. */
  sweep: {
    spin: 0.2,
    glow: 1.1,
    gap: 0.1,
    layout: () => [true, 0.92, GLYPH.full],
    piece: (p) => {
      const head = RING_TOP + (p.T % 1.5) * ((Math.PI * 2) / 1.5);
      const near = bump(angleGap(p.a, head), 0.08);
      return { light: 0.35 + 0.9 * near, out: 0.06 * near };
    },
  },
} satisfies Record<string, Mood>;

export type RingMood = keyof typeof RING_MOODS;

/** Every mood, in the order the ring defines them. */
function isRingMood(name: string): name is RingMood {
  return name in RING_MOODS;
}

export const RING_MOOD_NAMES = Object.keys(RING_MOODS).filter(isRingMood);

type MoodTable = { [K in RingMood]: Mood };

const MOODS: MoodTable = RING_MOODS;

/** One drawn piece, in units of the ring radius. */
export type RingPiece = {
  start: number;
  arc: number;
  reach: number;
  thick: number;
  alpha: number;
  glyph: number;
};

export type RingFrame = {
  pieces: RingPiece[];
  dx: number;
  dy: number;
  sx: number;
  sy: number;
  scale: number;
};

/** One seed per color and size, so every copy of a mark starts on the same frame. */
export function ringSeed(color: string, size: number): number {
  let hash = 2166136261;
  for (const char of `${color}:${size}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

function seeded(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let next = Math.imul(state ^ (state >>> 15), 1 | state);
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function isSpinField(field: Mood["spin"]): field is (base: MoodBase) => number {
  return typeof field === "function";
}

function valueOf(field: Mood["spin"], base: MoodBase): number {
  return isSpinField(field) ? field(base) : field;
}

export type RingEngine = {
  setMood(mood: RingMood): void;
  /** Advance by `seconds` and return what to draw. */
  step(seconds: number, look?: number | null): RingFrame;
};

export function createRingEngine(seed: number, mood: RingMood): RingEngine {
  const random = seeded(seed);
  const count = RING_SLOTS;
  const lit = new Uint8Array(count);
  const span = new Float32Array(count);
  const glyph = new Uint8Array(count);
  const length = new Float32Array(count);
  const nextLit = new Uint8Array(count);
  const nextSpan = new Float32Array(count);
  const nextGlyph = new Uint8Array(count);
  const flipAt = new Float32Array(count).fill(-1);
  const swapped = new Uint8Array(count);

  let current = MOODS[mood];
  let previous = current;
  let moodStart = 0;
  let previousStart = 0;
  let blendStart = -RING_BLEND;
  let time = 0;
  let spin = RING_TOP - RING_SLOT / 2;

  const angleOf = (index: number) => spin + (index + 0.5) * RING_SLOT;
  const orderOf = (angle: number) => {
    const full = Math.PI * 2;
    return (((angleGap(angle, RING_TOP) % full) + full) % full) / full;
  };
  const describe = (index: number): PieceInfo => {
    const a = angleOf(index);
    return { i: index, a, rel: angleGap(a, RING_TOP), order: orderOf(a) };
  };

  function schedule(index: number, delay: number, target: Mood) {
    const [on, extent, mark] = target.layout(describe(index), random);
    nextLit[index] = on ? 1 : 0;
    nextSpan[index] = extent;
    nextGlyph[index] = mark;
    flipAt[index] = time + delay;
    swapped[index] = 0;
  }

  const control: RingControl = {
    random,
    step: 0,
    T: 0,
    memo: null,
    reflip: (index, delay = 0) => schedule(index, delay, current),
    indexAt: (angle) => {
      const full = Math.PI * 2;
      return (
        Math.floor(((((angle - spin) % full) + full) % full) / RING_SLOT) %
        count
      );
    },
  };

  for (let index = 0; index < count; index += 1) {
    const [on, extent, mark] = current.layout(describe(index), random);
    lit[index] = on ? 1 : 0;
    span[index] = extent;
    glyph[index] = mark;
    length[index] = on ? extent : 0;
  }

  function moodBase(target: Mood, start: number, look: number | null) {
    const base: MoodBase = { T: time, t: time - start, look };
    target.prepare?.(base);
    return base;
  }

  return {
    setMood(name) {
      const target = MOODS[name];
      if (target === current) return;
      previous = current;
      previousStart = moodStart;
      current = target;
      moodStart = time;
      blendStart = time;
      control.memo = null;
      for (let index = 0; index < count; index += 1) {
        schedule(index, orderOf(angleOf(index)) * count * RING_DOMINO, target);
      }
    },
    step(seconds, look = null) {
      const step = Math.min(0.05, Math.max(0, seconds));
      time += step;
      const raw = Math.min(1, (time - blendStart) / RING_BLEND);
      const mix = raw * raw * (3 - 2 * raw);
      const nowBase = moodBase(current, moodStart, look);
      const pastBase =
        mix < 1 ? moodBase(previous, previousStart, look) : nowBase;

      const nowSpin = valueOf(current.spin, nowBase);
      spin +=
        (mix < 1
          ? lerp(valueOf(previous.spin, pastBase), nowSpin, mix)
          : nowSpin) * step;
      const glow = lerp(previous.glow, current.glow, mix);
      const gap = lerp(previous.gap, current.gap, mix);
      const nowSilhouette = current.ring?.(nowBase) ?? {};
      const pastSilhouette =
        mix < 1 ? (previous.ring?.(pastBase) ?? {}) : nowSilhouette;
      const silhouette = (key: keyof RingSilhouette, fallback: number) =>
        lerp(
          pastSilhouette[key] ?? fallback,
          nowSilhouette[key] ?? fallback,
          mix,
        );

      control.step = step;
      control.T = time;
      current.tick?.(control);

      const settle = Math.min(1, step * 7);
      const pieces: RingPiece[] = [];
      for (let index = 0; index < count; index += 1) {
        let fold = 1;
        let click = 0;
        const flip = flipAt[index] ?? -1;
        if (flip >= 0 && time >= flip) {
          const progress = (time - flip) / RING_FLIP;
          if (progress >= 0.5 && swapped[index] === 0) {
            lit[index] = nextLit[index] ?? 0;
            span[index] = nextSpan[index] ?? 0;
            glyph[index] = nextGlyph[index] ?? 0;
            swapped[index] = 1;
          }
          if (progress >= 1) flipAt[index] = -1;
          else {
            fold = Math.abs(Math.cos(Math.PI * progress));
            click = bump(progress - 0.5, 0.01);
          }
        }
        const target = lit[index] ? (span[index] ?? 0) : 0;
        const settled = length[index] ?? 0;
        length[index] = settled + (target - settled) * settle;

        const piece = describe(index);
        const nowPiece = current.piece?.({ ...nowBase, ...piece }) ?? {};
        const pastPiece =
          mix < 1
            ? (previous.piece?.({ ...pastBase, ...piece }) ?? {})
            : nowPiece;
        let light = lerp(pastPiece.light ?? 1, nowPiece.light ?? 1, mix);
        const out = lerp(pastPiece.out ?? 0, nowPiece.out ?? 0, mix);
        const thick = lerp(pastPiece.thick ?? 1, nowPiece.thick ?? 1, mix);
        if (look != null && current !== MOODS.curious) {
          light *= 1 + 0.35 * bump(angleGap(piece.a, look), 0.35);
        }
        light *= 1 + 0.6 * click;
        const arc = (RING_SLOT * (length[index] ?? 0) - RING_SLOT * gap) * fold;
        pieces.push({
          start: piece.a - arc / 2,
          arc,
          reach: 1 + out,
          thick: Math.max(0.2, thick),
          alpha: Math.max(0, Math.min(1, glow * light)),
          glyph: glyph[index] ?? 0,
        });
      }
      const scale = silhouette("scale", 1);
      return {
        pieces,
        dx: silhouette("dx", 0),
        dy: silhouette("dy", 0),
        sx: silhouette("sx", 1) * scale,
        sy: silhouette("sy", 1) * scale,
        scale,
      };
    },
  };
}

function point(cx: number, cy: number, r: number, angle: number): string {
  return `${(cx + Math.cos(angle) * r).toFixed(2)} ${(cy + Math.sin(angle) * r).toFixed(2)}`;
}

/** Annular sector from angle `a0` to `a1`, between radii `r0` and `r1`. */
export function sectorPath(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  a0: number,
  a1: number,
): string {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return (
    `M${point(cx, cy, r1, a0)}A${r1.toFixed(2)} ${r1.toFixed(2)} 0 ${large} 1 ${point(cx, cy, r1, a1)}` +
    `L${point(cx, cy, r0, a1)}A${r0.toFixed(2)} ${r0.toFixed(2)} 0 ${large} 0 ${point(cx, cy, r0, a0)}Z`
  );
}

function glyphCells(
  cx: number,
  cy: number,
  reach: number,
  half: number,
  piece: RingPiece,
  trim: number,
  inset: number,
): string {
  let path = "";
  const cell = piece.arc / 3;
  const seam = Math.min(cell * 0.2, RING_SLOT * 0.05);
  for (let part = 0; part < 3; part += 1) {
    if ((piece.glyph & (1 << part)) === 0) continue;
    const a0 = piece.start + part * cell + (part === 0 ? trim : seam / 2);
    const a1 = piece.start + (part + 1) * cell - (part === 2 ? trim : seam / 2);
    if (a1 <= a0) continue;
    path += sectorPath(cx, cy, reach - half + inset, reach, a0, a1);
  }
  return path;
}

/**
 * One piece as filled shapes: a solid outer half and an inner half cut into
 * three cells that the glyph lights. Small marks draw one solid strip.
 * `inset` trims every edge, which draws the white-hot core inside the glow.
 */
export function piecePath(
  cx: number,
  cy: number,
  radius: number,
  band: number,
  piece: RingPiece,
  legible: boolean,
  inset = 0,
): string {
  if (piece.arc <= 0.004) return "";
  const reach = radius * piece.reach;
  const thickness = band * piece.thick;
  const half = thickness / 2;
  const trim = inset / Math.max(reach, 1);
  const from = piece.start + trim;
  const to = piece.start + piece.arc - trim;
  if (to <= from) return "";
  if (!legible) {
    return sectorPath(
      cx,
      cy,
      reach - half + inset,
      reach + half - inset,
      from,
      to,
    );
  }
  return (
    sectorPath(cx, cy, reach + inset * 0.5, reach + half - inset, from, to) +
    glyphCells(cx, cy, reach, half, piece, trim, inset)
  );
}

function hslHex(hue: number, sat: number, light: number): string {
  const s = sat / 100;
  const l = light / 100;
  const k = (n: number) => (n + hue / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const value =
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

type RingTones = { glow: string; core: string };

/** Glow and core for a fill. Pass `null` for Nomad itself: ice white. */
export function ringTones(hex: string | null): RingTones {
  if (hex == null)
    return { glow: hslHex(205, 60, 80), core: hslHex(205, 60, 99) };
  const value = Number.parseInt(hex.slice(1), 16);
  const red = ((value >> 16) & 255) / 255;
  const green = ((value >> 8) & 255) / 255;
  const blue = (value & 255) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const light = (max + min) / 2;
  const delta = max - min;
  if (delta < 0.04) {
    if (light > 0.96)
      return { glow: hslHex(0, 0, 100), core: hslHex(0, 0, 100) };
    if (light < 0.08) return { glow: hslHex(0, 0, 7), core: hslHex(0, 0, 2) };
    const glow = Math.round(light * 100);
    return {
      glow: hslHex(0, 0, glow),
      core: hslHex(0, 0, Math.min(86, glow + 14)),
    };
  }
  const hue =
    max === red
      ? (green - blue) / delta + (green < blue ? 6 : 0)
      : max === green
        ? (blue - red) / delta + 2
        : (red - green) / delta + 4;
  const sat = delta / (1 - Math.abs(2 * light - 1));
  if (light < 0.46 || sat < 0.32) {
    const saturation = Math.round(sat * 100);
    const glow = Math.round(light * 100);
    return {
      glow: hslHex(hue * 60, saturation, glow),
      core: hslHex(hue * 60, saturation, Math.min(78, glow + 16)),
    };
  }
  const saturation = Math.round(Math.max(sat * 100, 72));
  return {
    glow: hslHex(hue * 60, saturation, 60),
    core: hslHex(hue * 60, saturation, 96),
  };
}
