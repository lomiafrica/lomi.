/**
 * Nomad color. Screen hex is what the app paints. The Pantone note is the
 * closest Solid Coated match for print, from a screen comparison, and should
 * be checked against a swatch book before anything is printed.
 *
 * Logo Day is orange. Logo Night is sky blue. The ring on both is cream.
 * Desert uses this same orange, sky, cream, and sand.
 * Profound is the mark and the site button. It does not replace sky or Logo Night.
 * Logo Black is matter with the cream ring. Logo White is true white with the matter ring.
 */
export const PALETTE = {
  /** Ring on every logo icon. Pantone 705 C. */
  cream: "#FFF4E6",
  /** True white. Logo White ground. Not cream. */
  white: "#FFFFFF",
  /**
   * Black matter. Logo Black ground, and the ring on Logo White.
   * Reads as black. Not #000000.
   */
  matter: "#0A0A0B",
  /** Logo Day ground, the agent orange. Pantone 1505 C. */
  orange: "#FF6700",
  /** Light edge of the Logo Day gradient. Pantone 2025 C. */
  ember: "#FF8A3D",
  /** Deep edge of the Logo Day gradient. Pantone 166 C. */
  emberDeep: "#E25000",
  /** Light edge of Logo Night, the agent sky. Pantone 2915 C. */
  sky: "#5DB2EC",
  /**
   * Theme blue on a light screen. Deeper than sky, lighter than Logo Night.
   */
  stream: "#2E8FD4",
  /**
   * Same blue on a dark screen, lifted so it stays light. Not navy.
   */
  streamNight: "#51A9E6",
  /** Sky fading into the ring cream, for the desert horizon. */
  skyMist: "#A6D0EA",
  /** Logo Night ground, the agent blue. Pantone 2727 C. */
  blue: "#1C7ED6",
  /**
   * Profound blue. The Nomad mark and the site button.
   * The same hex in day and night.
   */
  profound: "#2563EB",
  /** Desert Night sky, the agent night. Pantone 2118 C. */
  night: "#1D3474",
  /** Upper night sky, above the desert night blue. */
  nightDeep: "#0D1C4C",
  /** Desert day sand, the agent horizon. Pantone 7403 C. */
  sand: "#F6CC82",
  /** Lower lit face of the dune. */
  sandDeep: "#E7A95C",
  /** Crest highlight on the day dune. */
  sandLight: "#FFE2A2",
  /** Shadow face of the day dune. */
  shade: "#B4531F",
  shadeDeep: "#8C3B14",
  /**
   * Agent rose. The warm hue beside orange, not a second orange and not a blue.
   * Pantone 226 C.
   */
  rose: "#C23B78",
} as const;

export type PaletteName = keyof typeof PALETTE;
