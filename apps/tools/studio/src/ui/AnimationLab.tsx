import { useEffect, useMemo, useRef, useState } from "react";
import { NomadMark } from "../nomad/mark/NomadMark";
import { Silhouette } from "../nomad/Silhouette";
import { BOT_COLORS, COLOR_LABELS, MARK_FILL, setCanvasLight, type MarkColor } from "../nomad/mark/ink";
import { RING_PLAYS, type RingPlayName } from "../nomad/mark/plays";
import { RING_MOOD_NAMES, createRingEngine, piecePath, ringSeed, type RingFrame, type RingMood } from "../nomad/mark/ring";
import { RING_DRIFT } from "../nomad/mark/ring-motion";
import { MARK_SILHOUETTES, type MarkSilhouette } from "../nomad/mark/shapes";
import { downloadSvg, copyText } from "../engine/export";

const PLAY_NAMES = Object.keys(RING_PLAYS) as RingPlayName[];
const CANVAS = 7680;
const RADIUS = CANVAS * 0.34;

/** Render one still ring frame as a standalone SVG string. */
function frameSvg(frame: RingFrame, paint: string, background: string | null): string {
  const mid = CANVAS / 2;
  const band = RADIUS * 0.2;
  const pieces = frame.pieces
    .filter((p) => p.alpha > 0.01)
    .map((p) => {
      const d = piecePath(0, 0, RADIUS, band, p, true);
      return d ? '<path d="' + d + '" fill="' + paint + '" fill-opacity="' + p.alpha.toFixed(3) + '"/>' : "";
    })
    .join("");
  const bg = background ? '<rect width="' + CANVAS + '" height="' + CANVAS + '" fill="' + background + '"/>' : "";
  const t = "translate(" + (mid + frame.dx * RADIUS) + " " + (mid + frame.dy * RADIUS) + ") scale(" + frame.sx + " " + frame.sy + ")";
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ' + CANVAS + " " + CANVAS + '">' + bg + '<g transform="' + t + '">' + pieces + "</g></svg>\n";
}

export function AnimationLab() {
  const [mode, setMode] = useState<"mood" | "play">("mood");
  const [mood, setMood] = useState<RingMood>("idle");
  const [play, setPlay] = useState<RingPlayName>("greet");
  const [run, setRun] = useState(0);
  const [beat, setBeat] = useState(0);
  const [loop, setLoop] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [color, setColor] = useState<MarkColor>("black");
  const [light, setLight] = useState(false);
  const [scrub, setScrub] = useState<number | null>(null);
  const [shape, setShape] = useState<MarkSilhouette>("sun");

  useEffect(() => {
    setCanvasLight(light);
  }, [light]);

  // Sequence plays: advance beats on their own timers, optionally looping.
  useEffect(() => {
    if (mode !== "play") return;
    const beats = RING_PLAYS[play];
    setBeat(0);
    let step = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const queue = () => {
      const b = beats[step];
      if (b?.ms == null || step >= beats.length - 1) {
        if (loop) {
          const last = beats[beats.length - 1];
          timer = setTimeout(() => {
            step = 0;
            setBeat(0);
            queue();
          }, last?.ms ?? 1800);
        }
        return;
      }
      timer = setTimeout(() => {
        step += 1;
        setBeat(step);
        queue();
      }, b.ms);
    };
    queue();
    return () => {
      if (timer != null) clearTimeout(timer);
    };
  }, [mode, play, loop, run]);

  const activeMood: RingMood = mode === "play" ? (RING_PLAYS[play][beat]?.mood ?? "idle") : mood;

  const scrubFrame = useMemo(() => {
    if (scrub == null) return null;
    const engine = createRingEngine(ringSeed(color, 320), activeMood);
    let frame = engine.step(0);
    for (let t = 0; t < scrub; t += 0.05) frame = engine.step(Math.min(0.05, scrub - t));
    return frame;
  }, [scrub, activeMood, color]);

  const bg = light ? "#F4F1EA" : "#0B0B0D";
  const paint = color === "black" || color === "ink" ? (light ? "#0A0A0B" : "#FFFFFF") : MARK_FILL[color];
  const stageRef = useRef<HTMLDivElement>(null);

  const replay = () => {
    setScrub(null);
    setRun((r) => r + 1);
  };

  const exportFrame = async (copy: boolean) => {
    const engine = createRingEngine(ringSeed(color, 320), activeMood);
    let frame = engine.step(0);
    const seconds = scrub ?? 3;
    for (let t = 0; t < seconds; t += 0.05) frame = engine.step(0.05);
    const svg = frameSvg(frame, paint, bg);
    if (copy) await copyText(svg);
    else downloadSvg(svg, "nomad-ring-" + activeMood + ".svg");
  };

  return (
    <div className="lab">
      <section className="panel stage-panel" style={{ background: bg }}>
        <div className="stage" ref={stageRef}>
          {scrubFrame ? (
            <ScrubbedMark frame={scrubFrame} paint={paint} size={320} />
          ) : (
            <NomadMark color={color} size={320} mood={activeMood} animate={playing} run={run} speed={speed} light={light} />
          )}
        </div>
        <div className="stage-caption" style={{ color: light ? "#333" : "#bbb" }}>
          {mode === "play" ? "play · " + play + " · beat " + (beat + 1) + "/" + RING_PLAYS[play].length + " · " : "mood · "}
          {activeMood}
          {scrub != null ? " · scrubbed " + scrub.toFixed(2) + "s" : ""}
        </div>
      </section>

      <section className="panel controls">
        <div className="row">
          <div className="segmented">
            <button className={mode === "mood" ? "on" : ""} onClick={() => setMode("mood")}>Moods</button>
            <button className={mode === "play" ? "on" : ""} onClick={() => setMode("play")}>Plays</button>
          </div>
          <button onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
          <button onClick={replay}>Replay</button>
          <label className="check"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop plays</label>
        </div>

        {mode === "mood" ? (
          <div className="chips">
            {RING_MOOD_NAMES.map((m) => (
              <button key={m} className={"chip" + (m === mood ? " on" : "")} onClick={() => { setMood(m); setScrub(null); setRun((r) => r + 1); }}>{m}</button>
            ))}
          </div>
        ) : (
          <div className="chips">
            {PLAY_NAMES.map((p) => (
              <button key={p} className={"chip" + (p === play ? " on" : "")} onClick={() => { setPlay(p); setScrub(null); setRun((r) => r + 1); }}>
                {p} <small>{RING_PLAYS[p].map((b) => b.mood).join(" → ")}</small>
              </button>
            ))}
          </div>
        )}

        <div className="grid2">
          <label>Speed ×{speed.toFixed(2)} <span className="muted">(shipped drift {RING_DRIFT})</span>
            <input type="range" min={0} max={4} step={0.05} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
          </label>
          <label>Scrub {scrub == null ? "live" : scrub.toFixed(2) + "s"}
            <input type="range" min={0} max={8} step={0.05} value={scrub ?? 0} onChange={(e) => setScrub(Number(e.target.value))} />
          </label>
        </div>
        <div className="row">
          <button onClick={() => setScrub(null)} disabled={scrub == null}>Back to live</button>
          <label className="check"><input type="checkbox" checked={light} onChange={(e) => setLight(e.target.checked)} /> Light canvas</label>
          <button onClick={() => exportFrame(false)}>Download frame SVG</button>
          <button onClick={() => exportFrame(true)}>Copy frame SVG</button>
        </div>

        <h3>Ink</h3>
        <div className="swatches">
          {(["black", ...BOT_COLORS.filter((c) => c !== "black")] as MarkColor[]).concat(
            (Object.keys(MARK_FILL) as MarkColor[]).filter((c) => c !== "black" && !BOT_COLORS.includes(c)),
          ).map((c) => (
            <button
              key={c}
              title={COLOR_LABELS[c]}
              className={"swatch" + (c === color ? " on" : "")}
              style={{ background: c === "black" || c === "ink" ? (light ? "#0A0A0B" : "#FFFFFF") : MARK_FILL[c] }}
              onClick={() => setColor(c)}
            >
              <span>{COLOR_LABELS[c]}</span>
            </button>
          ))}
        </div>

        <h3>All moods at once</h3>
        <div className="mood-grid" style={{ background: bg }}>
          {RING_MOOD_NAMES.map((m) => (
            <button key={m} className="mood-cell" onClick={() => { setMode("mood"); setMood(m); setRun((r) => r + 1); }}>
              <NomadMark color={color} size={72} mood={m} animate={playing} run={run} speed={speed} light={light} />
              <span style={{ color: light ? "#333" : "#bbb" }}>{m}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel bodies">
        <h3>Studio bodies</h3>
        <p className="muted">The bot shapes from Nomad's design studio (src/mark/shapes.ts + studio-bodies.ts), at rest.</p>
        <div className="body-grid">
          {MARK_SILHOUETTES.map((s) => (
            <button key={s} className={"body-cell" + (s === shape ? " on" : "")} onClick={() => setShape(s)}>
              <Silhouette shape={s} size={84} fill={light ? "#0A0A0B" : "#FFF4E6"} eye={light ? "#FFFFFF" : "#1C7ED6"} />
              <span>{s}</span>
            </button>
          ))}
        </div>
        <div className="body-hero">
          <Silhouette shape={shape} size={220} fill={light ? "#0A0A0B" : "#FFF4E6"} eye={light ? "#FFFFFF" : "#1C7ED6"} />
        </div>
      </section>
    </div>
  );
}

function ScrubbedMark({ frame, paint, size }: { frame: RingFrame; paint: string; size: number }) {
  const mid = CANVAS / 2;
  const band = RADIUS * 0.2;
  const t = "translate(" + (mid + frame.dx * RADIUS) + " " + (mid + frame.dy * RADIUS) + ") scale(" + frame.sx + " " + frame.sy + ")";
  return (
    <svg width={size} height={size} viewBox={"0 0 " + CANVAS + " " + CANVAS} style={{ display: "block", overflow: "visible" }}>
      <g transform={t}>
        {frame.pieces.map((p, i) => {
          if (p.alpha <= 0.01) return null;
          const d = piecePath(0, 0, RADIUS, band, p, true);
          return d ? <path key={i} d={d} fill={paint} fillOpacity={p.alpha} /> : null;
        })}
      </g>
    </svg>
  );
}
