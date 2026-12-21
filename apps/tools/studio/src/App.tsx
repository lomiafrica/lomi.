import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ARTWORKS, BRANDS, getArtwork, getPreset } from "./brands";
import type { Artwork, BrandId, Colors, PresetGroup, SlotKey } from "./brands/types";
import { colorsFor, invertHex, isHexColor, normalizeHex, renderSvg } from "./engine/renderSvg";
import { PNG_SIZES, copyText, downloadPng, downloadSvg } from "./engine/export";
import { AnimationLab } from "./ui/AnimationLab";
import { ElanLab } from "./ui/ElanLab";
import { SouffleLab } from "./ui/SouffleLab";

type View = "logos" | "motion";

type EditorState = {
  presetId: string;
  colors: Colors;
  gradient: boolean;
  iconTile: boolean;
  padding: number;
  scale: number;
  transparent: boolean;
  rounded: boolean;
};

function initialState(artwork: Artwork): EditorState {
  const preset = getPreset(artwork, artwork.defaultPreset);
  const resolved = colorsFor(artwork, preset);
  return {
    presetId: preset.id,
    colors: { ...resolved },
    gradient: preset.gradient ?? preset.colors.backgroundEnd != null,
    iconTile: artwork.lockup?.iconTile ?? true,
    padding: artwork.defaultPadding ?? (artwork.kind === "wordmark" ? 0.06 : 0),
    scale: 1,
    transparent: false,
    rounded: false,
  };
}

const GROUP_ORDER: PresetGroup[] = ["Core", "Light / Dark", "Colorways", "Places", "Monochrome"];

function useSvgUrl(svg: string): string {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [svg]);
  return url;
}

function SvgImage({ svg, size, className, alt }: { svg: string; size?: number | string; className?: string; alt: string }) {
  const url = useSvgUrl(svg);
  return <img src={url} alt={alt} className={className} style={size != null ? { width: size, height: size } : undefined} draggable={false} />;
}

export function App() {
  const [brandId, setBrandId] = useState<BrandId>(() => {
    const b = new URLSearchParams(location.search).get("brand");
    return b === "nomad" || b === "alize" || b === "incorporate" ? b : "lomi";
  });
  const brand = BRANDS.find((b) => b.id === brandId)!;
  const [artworkId, setArtworkId] = useState(() => {
    const a = new URLSearchParams(location.search).get("artwork");
    return a && brand.artworks.some((x) => x.id === a) ? a : brand.artworks[0]!.id;
  });
  const artwork = getArtwork(artworkId);
  const [view, setView] = useState<View>(() =>
    brand.animationName && new URLSearchParams(location.search).get("view") === "motion" ? "motion" : "logos",
  );
  const [state, setState] = useState<EditorState>(() => initialState(artwork));
  const [overlay, setOverlay] = useState(false);
  const [toast, setToast] = useState("");

  const selectBrand = (id: BrandId) => {
    const b = BRANDS.find((x) => x.id === id)!;
    setBrandId(id);
    setArtworkId(b.artworks[0]!.id);
    setState(initialState(b.artworks[0]!));
    if (!b.animationName) setView("logos");
  };
  const selectArtwork = (id: string) => {
    setArtworkId(id);
    setState(initialState(getArtwork(id)));
  };
  const loadPreset = (presetId: string) => {
    const preset = getPreset(artwork, presetId);
    const resolved = colorsFor(artwork, preset);
    setState((s) => ({
      ...s,
      presetId,
      colors: { ...resolved },
      gradient: preset.gradient ?? preset.colors.backgroundEnd != null,
    }));
  };

  const renderOpts = useMemo(
    () => ({
      padding: state.padding,
      scale: state.scale,
      transparent: state.transparent,
      gradient: state.gradient,
      iconTile: state.iconTile,
      cornerRadius: state.rounded ? 0.2237 : 0,
    }),
    [state],
  );

  const svg = useMemo(
    () => renderSvg(artwork, state.colors, { ...renderOpts, idPrefix: "master", pretty: true }),
    [artwork, state.colors, renderOpts],
  );
  const squareSvg = useMemo(
    () =>
      renderSvg(artwork, state.colors, {
        ...renderOpts,
        square: true,
        padding: artwork.kind === "wordmark" ? Math.max(state.padding, 0.1) : state.padding,
        idPrefix: "sq",
      }),
    [artwork, state.colors, renderOpts, state.padding],
  );
  const iconSvg = useMemo(
    () =>
      renderSvg(artwork, state.colors, {
        ...renderOpts,
        square: true,
        cornerRadius: 0,
        padding: artwork.kind === "wordmark" ? Math.max(state.padding, 0.1) : state.padding,
        idPrefix: "icon",
      }),
    [artwork, state.colors, renderOpts, state.padding],
  );

  const fileBase = artwork.id + "-" + state.presetId;
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1600);
  };

  const setColor = (slot: SlotKey, value: string) =>
    setState((s) => ({ ...s, colors: { ...s.colors, [slot]: value } }));

  const randomize = () => {
    const rnd = () => "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0").toUpperCase();
    const bg = rnd();
    setState((s) => ({
      ...s,
      colors: {
        ...s.colors,
        background: bg,
        backgroundMid: s.colors.backgroundMid ? rnd() : undefined,
        backgroundEnd: s.gradient ? rnd() : s.colors.backgroundEnd,
        mark: rnd(),
        accent: rnd(),
        text: rnd(),
        iconBg: rnd(),
      },
    }));
  };
  const invert = () =>
    setState((s) => ({
      ...s,
      colors: Object.fromEntries(
        Object.entries(s.colors).map(([k, v]) => [k, v && isHexColor(v) ? invertHex(v) : v]),
      ) as Colors,
    }));

  const groups = GROUP_ORDER.map((g) => ({ g, items: artwork.presets.filter((p) => p.group === g) })).filter((x) => x.items.length);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand-title">
          <span className="logo-dot" /> studio <small>LOMI. INC brand studio</small>
        </div>
        <nav className="segmented">
          {BRANDS.map((b) => (
            <button key={b.id} className={b.id === brandId ? "on" : ""} onClick={() => selectBrand(b.id)}>
              {b.name}
            </button>
          ))}
        </nav>
        {brand.animationName && (
          <nav className="segmented">
            <button className={view === "logos" ? "on" : ""} onClick={() => setView("logos")}>Logos</button>
            <button className={view === "motion" ? "on" : ""} onClick={() => setView("motion")}>
              {brand.animationName} Lab
            </button>
          </nav>
        )}
      </header>

      {view === "motion" && brandId === "nomad" ? (
        <AnimationLab />
      ) : view === "motion" && brandId === "lomi" ? (
        <ElanLab />
      ) : view === "motion" && brandId === "alize" ? (
        <SouffleLab />
      ) : (
        <main className="layout">
          <aside className="panel left">
            <h3>Artwork ({brand.artworks.length})</h3>
            <div className="artwork-list">
              {brand.artworks.map((a) => (
                <button key={a.id} className={"artwork-item" + (a.id === artwork.id ? " on" : "")} onClick={() => selectArtwork(a.id)}>
                  <SvgImage
                    svg={renderSvg(a, colorsFor(a, getPreset(a, a.defaultPreset)), {
                      gradient: getPreset(a, a.defaultPreset).gradient,
                      idPrefix: "thumb-" + a.id,
                      square: true,
                    })}
                    size={40}
                    alt=""
                  />
                  <span>{a.name}</span>
                </button>
              ))}
            </div>
            <p className="muted small">Source: {artwork.source}</p>
            {artwork.note && <p className="muted small">{artwork.note}</p>}

            <h3>Presets</h3>
            {groups.map(({ g, items }) => (
              <div key={g} className="preset-group">
                <div className="group-label">{g}</div>
                <div className="preset-grid">
                  {items.map((p) => (
                    <button key={p.id} className={"preset" + (p.id === state.presetId ? " on" : "")} onClick={() => loadPreset(p.id)} title={p.name}>
                      <SvgImage
                        svg={renderSvg(artwork, colorsFor(artwork, p), {
                          gradient: p.gradient,
                          idPrefix: "p-" + artwork.id + "-" + p.id,
                          square: artwork.kind !== "wordmark",
                          cornerRadius: 0.18,
                        })}
                        alt={p.name}
                      />
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </aside>

          <section className="center">
            <div className="panel master">
              <div className="panel-head">
                <h3>{artwork.name}</h3>
                <div className="row">
                  <label className="check"><input type="checkbox" checked={overlay} onChange={(e) => setOverlay(e.target.checked)} /> Grid / safe zone</label>
                  <label className="check"><input type="checkbox" checked={state.rounded} onChange={(e) => setState((s) => ({ ...s, rounded: e.target.checked }))} /> Rounded preview</label>
                </div>
              </div>
              <div className={"master-stage" + (state.transparent ? " checker" : "")}>
                <SvgImage svg={svg} alt={artwork.name} className="master-img" />
                {overlay && <SafeZone />}
              </div>
            </div>

            <div className="panel surfaces">
              <h3>Surfaces</h3>
              <div className="surface-grid">
                <Surface title="iOS · Light">
                  <div className="wallpaper light"><div className="ios-icon"><SvgImage svg={iconSvg} alt="" /></div><span>{brand.name}</span></div>
                </Surface>
                <Surface title="iOS · Dark">
                  <div className="wallpaper dark"><div className="ios-icon"><SvgImage svg={iconSvg} alt="" /></div><span>{brand.name}</span></div>
                </Surface>
                <Surface title="macOS Dock">
                  <div className="dock">
                    <div className="mac-icon"><SvgImage svg={iconSvg} alt="" /></div>
                    <div className="mac-icon dim" />
                    <div className="mac-icon dim" />
                  </div>
                </Surface>
                <Surface title="Favicon · browser tab">
                  <div className="tabs">
                    <div className="tab light"><SvgImage svg={iconSvg} size={16} alt="" /><span>{brand.name}</span></div>
                    <div className="tab dark"><SvgImage svg={iconSvg} size={32} alt="" /><span>Dashboard</span></div>
                  </div>
                </Surface>
                <Surface title="Header · light">
                  <div className="header light">
                    <SvgImage svg={renderSvg(artwork, { ...state.colors, background: "#FFFFFF" }, { ...renderOpts, transparent: true, idPrefix: "hl" })} className="header-logo" alt="" />
                    <span className="nav">Products&nbsp;&nbsp;Docs&nbsp;&nbsp;Pricing</span>
                  </div>
                </Surface>
                <Surface title="Header · dark">
                  <div className="header dark">
                    <SvgImage svg={renderSvg(artwork, { ...state.colors, background: "#0F0F12" }, { ...renderOpts, transparent: artwork.kind !== "icon", idPrefix: "hd" })} className="header-logo" alt="" />
                    <span className="nav">Products&nbsp;&nbsp;Docs&nbsp;&nbsp;Pricing</span>
                  </div>
                </Surface>
              </div>
            </div>

            <div className="panel export-bar">
              <button className="primary" onClick={async () => flash((await copyText(svg)) ? "SVG copied" : "Copy failed")}>Copy SVG</button>
              <button onClick={() => downloadSvg(svg, fileBase + ".svg")}>Download SVG</button>
              {PNG_SIZES.map(({ size, label }) => (
                <button key={size} onClick={() => downloadPng(artwork.kind === "wordmark" && size !== 32 ? svg : squareSvg, size, fileBase + "-" + size + ".png")}>
                  PNG {label}
                </button>
              ))}
            </div>
            <details className="panel code">
              <summary>SVG source</summary>
              <pre>{svg}</pre>
            </details>
          </section>

          <aside className="panel right">
            <h3>Colors</h3>
            {artwork.fixedArt ? (
              <p className="muted small">This artwork is a fixed illustration; export it as shipped.</p>
            ) : (
              <>
                {artwork.slots.includes("mark") && (
                  <ColorField label="Logo / Icon" value={state.colors.mark} onChange={(v) => setColor("mark", v)} />
                )}
                {artwork.slots.includes("text") && (
                  <ColorField label="Text / Wordmark" value={state.colors.text ?? state.colors.mark} onChange={(v) => setColor("text", v)} />
                )}
                {artwork.slots.includes("accent") && (
                  <ColorField
                    label={artwork.kind === "wordmark" ? "Period / Accent" : "Accent / Orb"}
                    value={state.colors.accent ?? state.colors.mark}
                    onChange={(v) => setColor("accent", v)}
                  />
                )}
                {artwork.slots.includes("iconBg") && (
                  <>
                    <label className="check">
                      <input type="checkbox" checked={state.iconTile} onChange={(e) => setState((s) => ({ ...s, iconTile: e.target.checked }))} />
                      Show icon tile background
                    </label>
                    {state.iconTile && (
                      <ColorField label="Icon Tile Bg" value={state.colors.iconBg ?? state.colors.background} onChange={(v) => setColor("iconBg", v)} />
                    )}
                  </>
                )}
                {artwork.slots.includes("background") && (
                  <ColorField
                    label={artwork.kind === "lockup" ? "Text / Lockup Bg" : artwork.kind === "wordmark" ? "Text Canvas Bg" : "Icon Background"}
                    value={state.colors.background}
                    onChange={(v) => setColor("background", v)}
                  />
                )}
                {artwork.slots.some((s) => s === "backgroundEnd" || s === "backgroundMid") && (
                  <>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={state.gradient}
                        onChange={(e) =>
                          setState((s) => ({
                            ...s,
                            gradient: e.target.checked,
                            colors: e.target.checked && !s.colors.backgroundEnd ? { ...s.colors, backgroundEnd: s.colors.background } : s.colors,
                          }))
                        }
                      />
                      Gradient background
                    </label>
                    {state.gradient && artwork.slots.includes("backgroundMid") && (
                      <ColorField label="Gradient middle" value={state.colors.backgroundMid ?? state.colors.background} onChange={(v) => setColor("backgroundMid", v)} />
                    )}
                    {state.gradient && (
                      <ColorField label="Gradient end" value={state.colors.backgroundEnd ?? state.colors.background} onChange={(v) => setColor("backgroundEnd", v)} />
                    )}
                  </>
                )}
                <label className="check">
                  <input type="checkbox" checked={state.transparent} onChange={(e) => setState((s) => ({ ...s, transparent: e.target.checked }))} />
                  Transparent background
                </label>
              </>
            )}

            <h3>Layout</h3>
            <label>Padding {(state.padding * 100).toFixed(0)}%
              <input type="range" min={0} max={0.4} step={0.01} value={state.padding} onChange={(e) => setState((s) => ({ ...s, padding: Number(e.target.value) }))} />
            </label>
            <label>Scale {state.scale.toFixed(2)}×
              <input type="range" min={0.3} max={1.6} step={0.01} value={state.scale} onChange={(e) => setState((s) => ({ ...s, scale: Number(e.target.value) }))} />
            </label>

            <div className="row wrap">
              <button onClick={() => setState(initialState(artwork))}>Reset to Default</button>
              <button onClick={randomize}>Randomize</button>
              <button onClick={invert}>Invert</button>
            </div>

            <h3>All brands ({ARTWORKS.length})</h3>
            <div className="all-brands">
              {ARTWORKS.map((a) => (
                <button key={a.id} title={a.name} onClick={() => { setBrandId(a.brand); selectArtwork(a.id); setView("logos"); }}>
                  <SvgImage
                    svg={renderSvg(a, colorsFor(a, getPreset(a, a.defaultPreset)), {
                      gradient: getPreset(a, a.defaultPreset).gradient,
                      idPrefix: "all-" + a.id,
                      square: true,
                      cornerRadius: 0.18,
                    })}
                    size={42}
                    alt={a.name}
                  />
                </button>
              ))}
            </div>
          </aside>
        </main>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Surface({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="surface">
      <div className="surface-title">{title}</div>
      {children}
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <label className="color-field">
      <span>{label}</span>
      <span className="color-inputs">
        <input type="color" value={isHexColor(value) ? value.slice(0, 7) : "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} />
        <input
          type="text"
          value={text}
          spellCheck={false}
          onChange={(e) => {
            setText(e.target.value);
            const n = normalizeHex(e.target.value);
            if (isHexColor(n)) onChange(n);
          }}
        />
      </span>
    </label>
  );
}

function SafeZone() {
  return (
    <svg className="safezone" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => (
        <g key={v} stroke="rgba(255,80,80,0.35)" strokeWidth="0.2">
          <line x1={v} y1={0} x2={v} y2={100} />
          <line x1={0} y1={v} x2={100} y2={v} />
        </g>
      ))}
      <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(80,180,255,0.7)" strokeWidth="0.4" strokeDasharray="2 1.5" />
      <rect x="10" y="10" width="80" height="80" fill="none" stroke="rgba(80,180,255,0.5)" strokeWidth="0.3" />
    </svg>
  );
}
