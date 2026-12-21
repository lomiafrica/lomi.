import { useCallback, useEffect, useState } from "react";
import { RING_PLAYS, type RingPlayName } from "./plays";
import type { RingMood } from "./ring";

type RingPlayState = {
  mood: RingMood;
  run: number;
  play(name: RingPlayName): void;
};

/** Plays a named sequence. `play` starts that sequence from the first beat. */
export function useRingPlay(initial: () => RingPlayName): RingPlayState {
  const [request, setRequest] = useState(() => ({
    name: initial(),
    run: 0,
  }));
  const [index, setIndex] = useState(0);
  const beats = RING_PLAYS[request.name];

  useEffect(() => {
    setIndex(0);
    let step = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const queue = () => {
      const beat = RING_PLAYS[request.name][step];
      if (beat?.ms == null) return;
      if (step >= RING_PLAYS[request.name].length - 1) return;
      timer = setTimeout(() => {
        step += 1;
        setIndex(step);
        queue();
      }, beat.ms);
    };
    queue();
    return () => {
      if (timer != null) clearTimeout(timer);
    };
  }, [request]);

  const play = useCallback((name: RingPlayName) => {
    setIndex(0);
    setRequest((current) => ({ name, run: current.run + 1 }));
  }, []);

  return {
    mood: beats[index]?.mood ?? beats[0]?.mood ?? "idle",
    run: request.run,
    play,
  };
}
