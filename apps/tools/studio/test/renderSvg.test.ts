import { describe, expect, it } from "vitest";
import { ARTWORKS, BRANDS, LOMI_DASHBOARD_BLUE, getArtwork } from "../src/brands";
import { colorsFor, renderSvg, splitSvg } from "../src/engine/renderSvg";
import { renderArtwork } from "../src/engine/cli";

const PATHS = {
  dot: "M 76.451886 40.129329 C 76.451886 61.739860 59.561406 79.258658 38.725943 79.258658 C 17.890480 79.258658 1.000000 61.739860 1.000000 40.129329 C 1.000000 18.518797 17.890480 1.000000 38.725943 1.000000 C 59.561406 1.000000 76.451886 18.518797 76.451886 40.129329 Z",
  left: "M 1.000000 247.767941 C 185.678075 247.767941 170.416661 54.598525 112.081631 1.000000 C 112.081631 12.497855 114.070642 22.571376 114.568534 32.383379 C 116.311152 66.725364 106.718662 108.349694 85.388871 135.389691 C 49.968109 180.292880 1.000000 181.299717 1.000000 247.767941 Z",
  rightStart: "M 126.174077 268.403587 L 156.016903 268.403587",
};

function wellFormed(svg: string): void {
  expect(svg.startsWith("<svg ")).toBe(true);
  expect(svg.trim().endsWith("</svg>")).toBe(true);
  expect(svg).not.toMatch(/\{\{|\}\}/);
  expect(svg).not.toContain("undefined");
  expect(svg).not.toContain("NaN");
  const ids = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) expect(ids.has(m[1])).toBe(true);
}

describe("brand catalog", () => {
  it("ships lomi., Nomad, Alizé and Incorporate", () => {
    expect(BRANDS.map((b) => b.id)).toEqual(["lomi", "nomad", "alize", "incorporate"]);
    for (const id of [
      "lomi-icon",
      "lomi-app-icon",
      "lomi-dashboard-icon",
      "lomi-favicon",
      "lomi-legacy",
      "lomi-wordmark",
      "lomi-wordmark-tile",
      "lomi-lockup",
      "lomi-stacked",
      "incorporate-icon",
      "incorporate-monogram",
      "incorporate-charte",
      "incorporate-seuil",
      "incorporate-wordmark",
      "incorporate-lockup",
    ]) {
      expect(getArtwork(id)).toBeTruthy();
    }
  });

  it("every artwork has a valid default preset", () => {
    for (const art of ARTWORKS) {
      expect(art.presets.some((p) => p.id === art.defaultPreset), art.id).toBe(true);
    }
  });
});

describe("renderSvg", () => {
  for (const artwork of ARTWORKS) {
    describe(artwork.id, () => {
      for (const preset of artwork.presets) {
        it("renders preset " + preset.id, () => {
          const svg = renderArtwork(artwork.id, preset.id, { idPrefix: "t" });
          wellFormed(svg);
          if (!artwork.fixedArt) {
            expect(svg.toUpperCase()).toContain(preset.colors.background.toUpperCase());
            if (artwork.slots.includes("mark")) expect(svg.toUpperCase()).toContain(preset.colors.mark.toUpperCase());
          }
        });
      }

      it("applies full independent color overrides", () => {
        if (artwork.fixedArt) return;
        const preset = artwork.presets[0]!;
        const svg = renderSvg(
          artwork,
          colorsFor(artwork, preset, {
            mark: "#123456",
            accent: "#654321",
            text: "#112233",
            iconBg: "#445566",
            background: "#ABCDEF",
            backgroundEnd: "#FEDCBA",
          }),
          { gradient: true, idPrefix: "o" },
        );
        wellFormed(svg);
        expect(svg).toContain("#ABCDEF");
        if (artwork.slots.includes("mark")) expect(svg).toContain("#123456");
        if (artwork.slots.includes("text")) expect(svg).toContain("#112233");
        if (artwork.slots.includes("accent")) expect(svg).toContain("#654321");
        if (artwork.slots.includes("iconBg")) expect(svg).toContain("#445566");
      });
    });
  }

  it("keeps the exact production lomi. icon paths, transforms and viewBox across all lomi. icon variants", () => {
    for (const id of ["lomi-icon", "lomi-app-icon", "lomi-dashboard-icon", "lomi-favicon"]) {
      const svg = renderArtwork(id, undefined, { idPrefix: "x" });
      expect(svg).toContain(PATHS.dot);
      expect(svg).toContain(PATHS.left);
      expect(svg).toContain(PATHS.rightStart);
      expect(svg).toContain('transform="scale(1,-1) translate(0,-350)"');
      expect(svg).toContain("translate(136.274051,251.587207)");
      expect(svg).toContain("translate(18.154129,18.154136)");
      expect(svg).toContain("translate(174.000000,23.313047)");
      expect(splitSvg(getArtwork(id).svg).viewBox).toEqual([0, 0, 350, 350]);
      expect((svg.match(/<path\b/g) ?? []).length).toBe(3);
    }
  });

  it("preserves exact lomi. legacy geometric mark paths", () => {
    const svg = renderArtwork("lomi-legacy", "mono-white", { idPrefix: "leg" });
    wellFormed(svg);
    expect((svg.match(/<path\b/g) ?? []).length).toBe(3);
    expect(svg).toContain("translate(140,122)");
    expect(svg).toContain("translate(273,122)");
    expect(svg).toContain("translate(407,123)");
  });

  it("supports independent icon, iconBg, text, accent, and background colors on lockups", () => {
    const art = getArtwork("lomi-lockup");
    const svg = renderSvg(
      art,
      { background: "#FAFAFA", iconBg: "#2563EB", mark: "#FFFFFF", text: "#111111", accent: "#FF6700" },
      { gradient: false, idPrefix: "lk" },
    );
    wellFormed(svg);
    expect(svg).toContain('fill="#FAFAFA"');
    expect(svg).toContain('fill="#2563EB"');
    expect(svg).toContain('fill="#FFFFFF"');
    expect(svg).toContain('fill="#111111"');
    expect(svg).toContain('fill="#FF6700"');

    const noTile = renderSvg(
      art,
      { background: "#FAFAFA", iconBg: "#2563EB", mark: "#111111", text: "#111111", accent: "#2563EB" },
      { gradient: false, iconTile: false, idPrefix: "nt" },
    );
    expect(noTile).not.toContain('rx="79.2"');
  });

  it("uses the exact lomi. Dashboard Blue (#2563EB / #326FDA → #0F3F9A) for Incorporate", () => {
    const svg = renderArtwork("incorporate-icon", "dashboard-blue", { idPrefix: "inc" });
    wellFormed(svg);
    expect(svg).toContain(LOMI_DASHBOARD_BLUE.b400);
    expect(svg).toContain(LOMI_DASHBOARD_BLUE.b600);
    expect(svg).toContain(LOMI_DASHBOARD_BLUE.b700);
  });

  it("supports padding, square output, rounded preview and transparency", () => {
    const art = getArtwork("lomi-wordmark");
    const colors = { background: "#FFFFFF", mark: "#000000", text: "#000000", accent: "#2563EB" };
    const padded = renderSvg(art, colors, { padding: 0.2, idPrefix: "p" });
    expect(padded).toContain("translate(");
    const square = renderSvg(art, colors, { square: true, size: 1024, idPrefix: "s" });
    expect(square).toContain('viewBox="0 0 1024 1024"');
    expect(square).toContain('width="1024" height="1024"');
    const rounded = renderSvg(art, colors, { cornerRadius: 0.2, idPrefix: "r" });
    expect(rounded).toContain("clip-path");
    const clear = renderSvg(
      getArtwork("nomad-day"),
      { background: "#FF8A3D", backgroundEnd: "#E25000", mark: "#FFF4E6" },
      { transparent: true, idPrefix: "c" },
    );
    expect(clear).not.toMatch(/<rect width="1024" height="1024" fill="url/);
  });
});
