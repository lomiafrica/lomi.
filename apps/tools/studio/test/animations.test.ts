import { describe, expect, it } from "vitest";
import { ELAN_MOODS, ELAN_NAME, ELAN_PLAYS, LOMI_PATHS, renderElanSvg, sampleElan } from "../src/lomi/elan";
import { SOUFFLE_GEOMETRY, SOUFFLE_MOODS, SOUFFLE_NAME, SOUFFLE_PLAYS, renderSouffleSvg, sampleSouffle } from "../src/alize/souffle";

describe("Élan (lomi. icon animation)", () => {
  it("has a fitting name and valid moods + plays", () => {
    expect(ELAN_NAME).toBe("Élan");
    expect(ELAN_MOODS.length).toBeGreaterThanOrEqual(8);
    expect(Object.keys(ELAN_PLAYS).length).toBeGreaterThanOrEqual(4);
  });

  it("renders valid SVG with exact lomi. paths for every mood", () => {
    for (const mood of ELAN_MOODS) {
      const frame = sampleElan(mood, 1.25);
      const svg = renderElanSvg(frame, { background: "#0F0F12", mark: "#FFFFFF", accent: "#2563EB" });
      expect(svg.startsWith("<svg ")).toBe(true);
      expect(svg.trim().endsWith("</svg>")).toBe(true);
      expect(svg).not.toContain("NaN");
      expect(svg).toContain(LOMI_PATHS.orb);
      expect(svg).toContain(LOMI_PATHS.leftWing);
      expect(svg).toContain(LOMI_PATHS.rightWing);
      expect(svg).toContain('fill="#2563EB"');
    }
  });
});

describe("Souffle (Alizé icon circle animation)", () => {
  it("has a fitting name and uses exact 20-segment geometry", () => {
    expect(SOUFFLE_NAME).toBe("Souffle");
    expect(SOUFFLE_GEOMETRY.slots).toBe(20);
    expect(SOUFFLE_MOODS.length).toBeGreaterThanOrEqual(8);
    expect(Object.keys(SOUFFLE_PLAYS).length).toBeGreaterThanOrEqual(4);
  });

  it("renders valid 20-segment SVG for every mood", () => {
    for (const mood of SOUFFLE_MOODS) {
      const frame = sampleSouffle(mood, 1.25);
      expect(frame.segments.length).toBe(20);
      const svg = renderSouffleSvg(frame, { background: "#2A7660", backgroundEnd: "#071A16", mark: "#F6F3EC", accent: "#E0B15A" });
      expect(svg.startsWith("<svg ")).toBe(true);
      expect(svg.trim().endsWith("</svg>")).toBe(true);
      expect(svg).not.toContain("NaN");
      expect((svg.match(/<path /g) ?? []).length).toBe(20);
    }
  });
});
