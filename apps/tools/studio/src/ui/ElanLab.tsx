import { useEffect, useState } from "react";
import {
  ELAN_MOODS,
  ELAN_NAME,
  ELAN_PLAYS,
  ELAN_PLAY_NAMES,
  ELAN_TAGLINE,
  LOMI_PATHS,
  renderElanSvg,
  sampleElan,
  type ElanFrame,
  type ElanMood,
  type ElanPlayName,
} from "../lomi/elan";
import { LOMI_DASHBOARD_BLUE } from "../brands/lomi";
import { copyText, downloadSvg } from "../engine/export";

const THEMES = [
  { id: "obsidian", name: "Production", bg: "#0F0F12", mark: "#FFFFFF", accent: "#FFFFFF" },
  { id: "dashboard", name: "Dashboard Blue", bg: LOMI_DASHBOARD_BLUE.b600, mark: "#FFFFFF", accent: "#FFFFFF" },
  { id: "obsidian-blue", name: "Obsidian + Blue Orb", bg: "#0F0F12", mark: "#FFFFFF", accent: LOMI_DASHBOARD_BLUE.b600 },
  { id: "light", name: "Light", bg: "#FFFFFF", mark: "#0F0F12", accent: LOMI_DASHBOARD_BLUE.b600 },
  { id: "pine", name: "Pine + Gold", bg: "#0F3D32", mark: "#F6F3EC", accent: "#E0B15A" },
] as const;

function ElanSvg({ frame, mark, accent, size }: { frame: ElanFrame; mark: string; accent: string; size: number }) {
  const f = (n: number) => Number(n.toFixed(3)).toString();
  const bodyT = `translate(175 ${f(175 + frame.bodyDy)}) scale(${f(frame.bodyScale)}) translate(-175 -175)`;
  const orbT = `translate(175 ${f(291.7 + frame.orbDy)}) scale(${f(frame.orbScale)}) translate(-175 -291.7) translate(136.274051,251.587207)`;
  const leftT = `translate(130 60) rotate(${f(frame.leftRotate)}) translate(-130 -60) translate(18.154129,18.154136)`;
  const rightT = `translate(185 60) rotate(${f(frame.rightRotate)}) translate(-185 -60) translate(174.000000,23.313047)`;
  return (
    <svg width={size} height={size} viewBox="0 0 350 350" aria-hidden style={{ display: "block", overflow: "visible" }}>
      <g transform="scale(1,-1) translate(0,-350)">
        <g transform={bodyT}>
          {frame.haloOpacity > 0.01 && frame.haloRadius > 0 && (
            <circle cx={175} cy={291.7 + frame.orbDy} r={frame.haloRadius} fill="none" stroke={accent} strokeWidth={4} strokeOpacity={frame.haloOpacity} />
          )}
          <path d={LOMI_PATHS.orb} transform={orbT} fill={accent} fillOpacity={frame.orbOpacity} />
          <path d={LOMI_PATHS.leftWing} transform={leftT} fill={mark} fillOpacity={frame.leftOpacity} />
          <path d={LOMI_PATHS.rightWing} transform={rightT} fill={mark} fillOpacity={frame.rightOpacity} />
        </g>
      </g>
    </svg>
  );
}

export function ElanLab() {
  const [mode, setMode] = useState<"mood" | "play">("mood");
  const [mood, setMood] = useState<ElanMood>("pulse");
  const [play, setPlay] = useState<ElanPlayName>("payment");
  const [beat, setBeat] = useState(0);
  const [loop, setLoop] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [scrub, setScrub] = useState<number | null>(null);
  const [t, setT] = useState(0.6);
  const [run, setRun] = useState(0);
  const [bg, setBg] = useState("#0F0F12");
  const [mark, setMark] = useState("#FFFFFF");
  const [accent, setAccent] = useState<string>(LOMI_DASHBOARD_BLUE.b600);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (mode !== "play") return;
    const beats = ELAN_PLAYS[play];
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

  const activeMood: ElanMood = mode === "play" ? (ELAN_PLAYS[play][beat]?.mood ?? "idle") : mood;
  const activeTime = scrub ?? t;
  const frame = sampleElan(activeMood, activeTime);

  const exportFrame = async (copy: boolean) => {
    const svg = renderElanSvg(frame, { background: bg, mark, accent });
    if (copy) {
      await copyText(svg);
      setToast("Élan SVG copied");
      setTimeout(() => setToast(""), 1500);
    } else {
      downloadSvg(svg, `lomi-elan-${activeMood}.svg`);
    }
  };

  return (
    <div className="lab">
      <section className="panel stage-panel" style={{ background: bg }}>
        <div className="lab-badge">
          <strong>{ELAN_NAME}</strong>
          <span>{ELAN_TAGLINE}</span>
        </div>
        <div className="stage">
          <ElanSvg frame={frame} mark={mark} accent={accent} size={280} />
        </div>
        <div className="stage-caption" style={{ color: bg === "#FFFFFF" ? "#333" : "#bbb" }}>
          {ELAN_NAME} · {mode === "play" ? `play ${play} (${beat + 1}/${ELAN_PLAYS[play].length}) · ` : "mood · "}
          {activeMood}
          {scrub != null ? ` · ${scrub.toFixed(2)}s` : ""}
        </div>
      </section>

      <section className="panel controls">
        <div className="row wrap">
          <div className="segmented">
            <button className={mode === "mood" ? "on" : ""} onClick={() => setMode("mood")}>Moods ({ELAN_MOODS.length})</button>
            <button className={mode === "play" ? "on" : ""} onClick={() => setMode("play")}>Plays ({ELAN_PLAY_NAMES.length})</button>
          </div>
          <button onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
          <button onClick={() => { setScrub(null); setT(0); setRun((r) => r + 1); }}>Replay</button>
          <label className="check"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop plays</label>
        </div>

        {mode === "mood" ? (
          <div className="chips">
            {ELAN_MOODS.map((m) => (
              <button key={m} className={"chip" + (m === mood ? " on" : "")} onClick={() => { setMood(m); setScrub(null); }}>{m}</button>
            ))}
          </div>
        ) : (
          <div className="chips">
            {ELAN_PLAY_NAMES.map((p) => (
              <button key={p} className={"chip" + (p === play ? " on" : "")} onClick={() => { setPlay(p); setScrub(null); setRun((r) => r + 1); }}>
                {p} <small>{ELAN_PLAYS[p].map((b) => b.mood).join(" → ")}</small>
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

        <h3>All Élan moods</h3>
        <div className="mood-grid" style={{ background: bg }}>
          {ELAN_MOODS.map((m) => (
            <button key={m} className="mood-cell" onClick={() => { setMode("mood"); setMood(m); setScrub(null); }}>
              <ElanSvg frame={sampleElan(m, activeTime)} mark={mark} accent={accent} size={64} />
              <span style={{ color: bg === "#FFFFFF" ? "#333" : "#bbb" }}>{m}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h3>Élan Colors</h3>
        <div className="chips">
          {THEMES.map((th) => (
            <button key={th.id} className="chip" onClick={() => { setBg(th.bg); setMark(th.mark); setAccent(th.accent); }}>
              {th.name}
            </button>
          ))}
        </div>
        <label className="color-field">
          <span>Background</span>
          <span className="color-inputs">
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value.toUpperCase())} />
            <input type="text" value={bg} onChange={(e) => setBg(e.target.value)} />
          </span>
        </label>
        <label className="color-field">
          <span>Wings (Mark)</span>
          <span className="color-inputs">
            <input type="color" value={mark} onChange={(e) => setMark(e.target.value.toUpperCase())} />
            <input type="text" value={mark} onChange={(e) => setMark(e.target.value)} />
          </span>
        </label>
        <label className="color-field">
          <span>Orb (Accent)</span>
          <span className="color-inputs">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value.toUpperCase())} />
            <input type="text" value={accent} onChange={(e) => setAccent(e.target.value)} />
          </span>
        </label>
        <p className="muted small" style={{ marginTop: 14 }}>
          Named <strong>{ELAN_NAME}</strong> — animates the exact 3 production vector paths of lomi. without altering geometry.
        </p>
      </section>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
