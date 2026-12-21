import { useEffect, useState } from "react";
import {
  SOUFFLE_MOODS,
  SOUFFLE_NAME,
  SOUFFLE_PLAYS,
  SOUFFLE_PLAY_NAMES,
  SOUFFLE_TAGLINE,
  renderSouffleSvg,
  sampleSouffle,
  souffleSegmentPath,
  type SouffleFrame,
  type SouffleMood,
  type SoufflePlayName,
} from "../alize/souffle";
import { copyText, downloadSvg } from "../engine/export";

const THEMES = [
  { id: "pine", name: "Production Pine", bg: "#2A7660", bgEnd: "#071A16", mark: "#F6F3EC", accent: "#E0B15A" },
  { id: "paper", name: "Harmattan Paper", bg: "#F6F3EC", bgEnd: "#E7E1D4", mark: "#0F3D32", accent: "#C8A14A" },
  { id: "night", name: "Night", bg: "#0F3D32", bgEnd: "#020807", mark: "#F6F3EC", accent: "#E0B15A" },
  { id: "dashboard", name: "Dashboard Blue", bg: "#326FDA", bgEnd: "#0F3F9A", mark: "#FFFFFF", accent: "#C4DAF8" },
  { id: "mono", name: "Monochrome", bg: "#0A0A0B", bgEnd: "#0A0A0B", mark: "#FFFFFF", accent: "#FFFFFF" },
] as const;

function SouffleSvg({ frame, mark, accent, size }: { frame: SouffleFrame; mark: string; accent: string; size: number }) {
  const t = `translate(512 512) rotate(${frame.tiltDeg.toFixed(2)}) scale(${frame.scaleX.toFixed(6)} ${frame.scaleY.toFixed(6)})`;
  return (
    <svg width={size} height={size} viewBox="0 0 1024 1024" aria-hidden style={{ display: "block", overflow: "visible" }}>
      <g transform={t}>
        {frame.segments.map((seg) => (
          <path key={seg.index} d={souffleSegmentPath(seg)} fill={seg.accentMix ? accent : mark} fillOpacity={seg.opacity} />
        ))}
      </g>
    </svg>
  );
}

export function SouffleLab() {
  const [mode, setMode] = useState<"mood" | "play">("mood");
  const [mood, setMood] = useState<SouffleMood>("breeze");
  const [play, setPlay] = useState<SoufflePlayName>("tradeWind");
  const [beat, setBeat] = useState(0);
  const [loop, setLoop] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [scrub, setScrub] = useState<number | null>(null);
  const [t, setT] = useState(0.8);
  const [run, setRun] = useState(0);
  const [bg, setBg] = useState("#2A7660");
  const [bgEnd, setBgEnd] = useState("#071A16");
  const [mark, setMark] = useState("#F6F3EC");
  const [accent, setAccent] = useState("#E0B15A");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (mode !== "play") return;
    const beats = SOUFFLE_PLAYS[play];
    setBeat(0);
    let step = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const queue = () => {
      const b = beats[step];
      if (!b || !("ms" in b) || b.ms == null || step >= beats.length - 1) {
        if (loop) {
          timer = setTimeout(() => {
            step = 0;
            setBeat(0);
            queue();
          }, 1600);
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

  useEffect(() => {
    if (!playing || scrub != null) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((prev) => prev + dt * speed);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, scrub]);

  const activeMood: SouffleMood = mode === "play" ? (SOUFFLE_PLAYS[play][beat]?.mood ?? "breeze") : mood;
  const activeTime = scrub ?? t;
  const frame = sampleSouffle(activeMood, activeTime);
  const stageBg = bg === bgEnd ? bg : `radial-gradient(circle at 22% 18%, ${bg}, ${bgEnd} 88%)`;
  const isLight = bg.toUpperCase() === "#F6F3EC" || bg.toUpperCase() === "#FFFFFF";

  const exportFrame = async (copy: boolean) => {
    const svg = renderSouffleSvg(frame, { background: bg, backgroundEnd: bgEnd, mark, accent });
    if (copy) {
      await copyText(svg);
      setToast("Souffle SVG copied");
      setTimeout(() => setToast(""), 1500);
    } else {
      downloadSvg(svg, `alize-souffle-${activeMood}.svg`);
    }
  };

  return (
    <div className="lab">
      <section className="panel stage-panel" style={{ background: stageBg }}>
        <div className="lab-badge" style={{ color: isLight ? "#0F3D32" : "#F6F3EC" }}>
          <strong>{SOUFFLE_NAME}</strong>
          <span>{SOUFFLE_TAGLINE}</span>
        </div>
        <div className="stage">
          <SouffleSvg frame={frame} mark={mark} accent={accent} size={310} />
        </div>
        <div className="stage-caption" style={{ color: isLight ? "#0F3D32" : "#d8e6df" }}>
          {SOUFFLE_NAME} · {mode === "play" ? `play ${play} (${beat + 1}/${SOUFFLE_PLAYS[play].length}) · ` : "mood · "}
          {activeMood}
          {scrub != null ? ` · ${scrub.toFixed(2)}s` : ""}
        </div>
      </section>

      <section className="panel controls">
        <div className="row wrap">
          <div className="segmented">
            <button className={mode === "mood" ? "on" : ""} onClick={() => setMode("mood")}>Moods ({SOUFFLE_MOODS.length})</button>
            <button className={mode === "play" ? "on" : ""} onClick={() => setMode("play")}>Plays ({SOUFFLE_PLAY_NAMES.length})</button>
          </div>
          <button onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
          <button onClick={() => { setScrub(null); setT(0); setRun((r) => r + 1); }}>Replay</button>
          <label className="check"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop plays</label>
        </div>

        {mode === "mood" ? (
          <div className="chips">
            {SOUFFLE_MOODS.map((m) => (
              <button key={m} className={"chip" + (m === mood ? " on" : "")} onClick={() => { setMood(m); setScrub(null); }}>{m}</button>
            ))}
          </div>
        ) : (
          <div className="chips">
            {SOUFFLE_PLAY_NAMES.map((p) => (
              <button key={p} className={"chip" + (p === play ? " on" : "")} onClick={() => { setPlay(p); setScrub(null); setRun((r) => r + 1); }}>
                {p} <small>{SOUFFLE_PLAYS[p].map((b) => b.mood).join(" → ")}</small>
              </button>
            ))}
          </div>
        )}

        <div className="grid2">
          <label>Speed ×{speed.toFixed(2)}
            <input type="range" min={0.1} max={3} step={0.05} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
          </label>
          <label>Scrub {scrub == null ? "live" : scrub.toFixed(2) + "s"}
            <input type="range" min={0} max={6} step={0.05} value={scrub ?? (t % 6)} onChange={(e) => setScrub(Number(e.target.value))} />
          </label>
        </div>
        <div className="row wrap">
          <button onClick={() => setScrub(null)} disabled={scrub == null}>Back to live</button>
          <button className="primary" onClick={() => exportFrame(true)}>Copy Frame SVG</button>
          <button onClick={() => exportFrame(false)}>Download Frame SVG</button>
        </div>

        <h3>All Souffle moods</h3>
        <div className="mood-grid" style={{ background: stageBg }}>
          {SOUFFLE_MOODS.map((m) => (
            <button key={m} className="mood-cell" onClick={() => { setMode("mood"); setMood(m); setScrub(null); }}>
              <SouffleSvg frame={sampleSouffle(m, activeTime)} mark={mark} accent={accent} size={68} />
              <span style={{ color: isLight ? "#0F3D32" : "#d8e6df" }}>{m}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h3>Souffle Colors</h3>
        <div className="chips">
          {THEMES.map((th) => (
            <button key={th.id} className="chip" onClick={() => { setBg(th.bg); setBgEnd(th.bgEnd); setMark(th.mark); setAccent(th.accent); }}>
              {th.name}
            </button>
          ))}
        </div>
        <label className="color-field">
          <span>Well Start (Bg)</span>
          <span className="color-inputs">
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value.toUpperCase())} />
            <input type="text" value={bg} onChange={(e) => setBg(e.target.value)} />
          </span>
        </label>
        <label className="color-field">
          <span>Well End</span>
          <span className="color-inputs">
            <input type="color" value={bgEnd} onChange={(e) => setBgEnd(e.target.value.toUpperCase())} />
            <input type="text" value={bgEnd} onChange={(e) => setBgEnd(e.target.value)} />
          </span>
        </label>
        <label className="color-field">
          <span>Ring (Mark)</span>
          <span className="color-inputs">
            <input type="color" value={mark} onChange={(e) => setMark(e.target.value.toUpperCase())} />
            <input type="text" value={mark} onChange={(e) => setMark(e.target.value)} />
          </span>
        </label>
        <label className="color-field">
          <span>Gust Highlight</span>
          <span className="color-inputs">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value.toUpperCase())} />
            <input type="text" value={accent} onChange={(e) => setAccent(e.target.value)} />
          </span>
        </label>
        <p className="muted small" style={{ marginTop: 14 }}>
          Named <strong>{SOUFFLE_NAME}</strong> — uses the exact 20-segment tilted Alizé ring geometry (R=382.98/313.34, −12° tilt).
        </p>
      </section>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
