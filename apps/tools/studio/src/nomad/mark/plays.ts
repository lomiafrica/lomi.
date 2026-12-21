import type { RingMood } from "./ring";

/** One mood in a named play. The last beat stays until another play starts. */
export type RingBeat = {
  mood: RingMood;
  ms?: number;
};

/** One hop of the happy ring, `|sin(t · 2.2)|`. */
const HAPPY_HOP_MS = Math.round((Math.PI / 2.2) * 1000);

/**
 * Named ring sequences. Import one of these wherever a ring should act,
 * instead of listing the moods again.
 *
 * greet: waking, listening, waiting, idle
 * wake: done, waking, idle
 * curious: curious
 * happy: happy for two hops, then idle
 * proud: proud
 * celebrate: celebrate
 */
function play(beats: readonly RingBeat[]): readonly RingBeat[] {
  return beats;
}

export const RING_PLAYS = {
  greet: play([
    { mood: "waking", ms: 1600 },
    { mood: "listening", ms: 1500 },
    { mood: "waiting", ms: 1600 },
    { mood: "idle" },
  ]),
  wake: play([
    { mood: "done", ms: 1200 },
    { mood: "waking", ms: 1600 },
    { mood: "idle" },
  ]),
  curious: play([{ mood: "curious" }]),
  happy: play([{ mood: "happy", ms: HAPPY_HOP_MS * 2 }, { mood: "idle" }]),
  proud: play([{ mood: "proud" }]),
  celebrate: play([{ mood: "celebrate" }]),
};

export type RingPlayName = keyof typeof RING_PLAYS;

/** Create screen, on open and on a color. */
export const ARRIVAL_PLAYS = [
  "greet",
  "wake",
  "curious",
  "happy",
  "proud",
] as const satisfies readonly RingPlayName[];

/** Create screen, when Create is pressed. */
export const COMMIT_PLAYS = [
  "proud",
  "celebrate",
] as const satisfies readonly RingPlayName[];

export function pickPlay<T extends RingPlayName>(
  plays: readonly [T, ...T[]],
): T {
  return plays[Math.floor(Math.random() * plays.length)] ?? plays[0];
}
