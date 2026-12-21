import { memo, useEffect, useRef, useState } from "react";
import { PALETTE } from "../brand/palette";
import { markPaint, type MarkColor } from "./ink";
import {
  createRingEngine,
  piecePath,
  RING_BAND,
  RING_BAND_SMALL,
  RING_RADIUS,
  ringSeed,
  type RingEngine,
  type RingFrame,
  type RingMood,
} from "./ring";
import { RING_DRIFT, STILL_SECONDS } from "./ring-motion";

export type MarkMood = RingMood;

/** The ring is drawn on an 8K canvas, then scaled to `size`, like the desert icon. */
const CANVAS = 7680;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function stillFrame(seed: number, mood: RingMood): RingFrame {
  const engine = createRingEngine(seed, mood);
  let frame = engine.step(0);
  for (let elapsed = 0; elapsed < STILL_SECONDS; elapsed += 0.05) {
    frame = engine.step(0.05);
  }
  return frame;
}

type Props = {
  color?: MarkColor;
  size?: number;
  mood?: MarkMood;
  /** Draws the ring in this ink instead of the mark color. */
  fill?: string;
  animate?: boolean;
  /** Bump this to start the current mood again, even when the name did not change. */
  run?: number;
  /** Keeps the first frame, the one the launch splash shows, until released. */
  hold?: boolean;
  /** Multiplies ring time. 1 = the shipped drift. */
  speed?: number;
  /** Light canvas: ink and black paint dark, like the phone app. */
  light?: boolean;
};

/** Nomad and every agent: one band of broken light that changes with its mood. Web port of NomadMark. */
export const NomadMark = memo(function NomadMark({
  color = "black",
  size = 48,
  mood = "idle",
  fill,
  animate = true,
  run = 0,
  hold = false,
  speed = 1,
  light = false,
}: Props) {
  const seed = ringSeed(color, size);
  const reducedMotion = useReducedMotion();
  const moving = animate && !reducedMotion;
  const engineRef = useRef<RingEngine | null>(null);
  const engineSeed = useRef(seed);
  const engineRun = useRef(run);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const [frame, setFrame] = useState(() =>
    moving ? createRingEngine(seed, mood).step(0) : stillFrame(seed, mood),
  );

  useEffect(() => {
    if (!moving) {
      engineRef.current = null;
      setFrame(stillFrame(seed, mood));
      return;
    }
    const engine = engineRef.current;
    if (engine == null || engineSeed.current !== seed || engineRun.current !== run) {
      engineRef.current = createRingEngine(seed, mood);
      engineSeed.current = seed;
      engineRun.current = run;
      setFrame(engineRef.current.step(0));
      return;
    }
    engine.setMood(mood);
  }, [mood, moving, run, seed]);

  useEffect(() => {
    if (!moving || hold) return;
    const interval = 1000 / (size < 56 ? 20 : 30);
    let last = performance.now();
    let pending = 0;
    let handle = 0;
    const tick = (now: number) => {
      pending += now - last;
      last = now;
      const engine = engineRef.current;
      if (engine != null && pending >= interval) {
        let next: RingFrame | null = null;
        while (pending > 0) {
          const slice = Math.min(pending, 50);
          next = engine.step((slice / 1000) * RING_DRIFT * speedRef.current);
          pending -= slice;
        }
        pending = 0;
        if (next != null) setFrame(next);
      }
      handle = requestAnimationFrame(tick);
    };
    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }, [hold, moving, size]);

  const legible = size >= 64;
  const radius = CANVAS * RING_RADIUS;
  const band = radius * (legible ? RING_BAND : RING_BAND_SMALL);
  const paint =
    fill ??
    (color === "ink" || color === "black"
      ? light
        ? PALETTE.matter
        : PALETTE.white
      : color === "blue"
        ? light
          ? PALETTE.stream
          : PALETTE.streamNight
        : markPaint(color));
  const mid = CANVAS / 2;
  const transform = `translate(${mid + frame.dx * radius} ${mid + frame.dy * radius}) scale(${frame.sx} ${frame.sy})`;

  return (
    <svg height={size} viewBox={`0 0 ${CANVAS} ${CANVAS}`} width={size} aria-hidden style={{ display: "block", overflow: "visible" }}>
      <g transform={transform}>
        {frame.pieces.map((piece, index) => {
          if (piece.alpha <= 0.01) return null;
          const body = piecePath(0, 0, radius, band, piece, legible);
          if (body === "") return null;
          return <path d={body} fill={paint} fillOpacity={piece.alpha} key={index} />;
        })}
      </g>
    </svg>
  );
});
