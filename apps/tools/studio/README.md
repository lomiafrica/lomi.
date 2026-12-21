# studio

Logo and icon preview studio for LOMI. INC brands: **lomi.** (icon, wordmark, icon + wordmark lockup), **Nomad** (Logo Day / Night plate, Desert Day / Night, and the animated ring mark with all its moods and plays) and **Alizé** (production app icon plus the six logo candidates).

It is the standalone evolution of the mark / brand / preview system in `lomiafrica/nomad` (`src/mark`, `src/brand`, `src/preview`).

## Setup

```bash
cd apps/tools/studio
pnpm install
pnpm dev        # http://localhost:5173
```

Other scripts: `pnpm typecheck`, `pnpm test`, `pnpm build` (output in `dist/`, static, can be hosted anywhere internal), `pnpm preview`.

Deep links: `?brand=nomad`, `?brand=nomad&view=motion`, `?brand=lomi&artwork=lomi-wordmark`, `?brand=alize`.

## What you can do

- Pick a brand, then an artwork, then a curated preset (Core, Light / Dark, Colorways, Places, Monochrome).
- Tweak colors live: background, gradient toggle with middle/end colors, mark/text, accent, transparency, padding, scale.
- Reset to Production Original, Randomize, Invert.
- Preview on surfaces: master square with grid / safe-zone overlay, iOS squircle on light and dark wallpapers, macOS Dock, browser-tab favicons (16 and 32 px), light and dark header lockups.
- Export: Copy SVG, Download SVG, PNG at 1024 (App Store / iOS), 512 (macOS), 180 (iOS @3x), 32 (favicon).
- **Nomad Animation Lab** (`?brand=nomad&view=motion`): all 22 ring moods, the 6 named plays (greet, wake, curious, happy, proud, celebrate) with looping, play/pause/replay, speed, scrubbing through a mood, ink colors, light/dark canvas, a grid of every mood at once, the 15 studio bot bodies, and SVG export of any frame.

## Sources of the geometry

| Artwork | Source |
| --- | --- |
| lomi. icon | `lomiafrica/website` `src/app/icon.svg` (identical bytes in `lomiafrica/lomi.` `apps/docs/app/icon.svg` and `lomiafrica/dashboard` `public/icon.svg`). The three vector paths, their transforms and the 350×350 viewBox are kept verbatim. The faint glass-overlay raster embedded in that file is dropped so the mark can be recolored. Overlay comparison against `lomiafrica/lomi-app` `AppIcon` 1024 px: IoU 0.992 after normalizing the bounding box. |
| lomi. wordmark | No vector wordmark exists in the repos. Outlined from the production raster `lomiafrica/website` `public/company/lomi_d.webp` with potrace (IoU 0.9986 against the raster). |
| Nomad | `lomiafrica/nomad` `assets/logo.svg`, `assets/logo-night.svg`, `assets/desert-day.svg`, `assets/desert-night.svg`; ring engine and bodies copied from `src/mark/*` and `src/brand/palette.ts` (nomad `ae840bb`). `NomadMark.tsx` is ported from react-native-svg to web SVG. |
| Alizé | `lomiafrica/alize` `design/logo/alize-final.svg` (matches the shipped AppIcon) and `design/logo-candidates/*/icon.svg`. |

Color slots are written in the SVG sources as `{{background}}`, `{{backgroundMid}}`, `{{backgroundEnd}}`, `{{mark}}`, `{{accent}}`. Mask whites and blacks are left untouched.

## Add a new brand

1. Put the SVG in `src/brands/art/<name>.svg`. Replace the colors you want to control with tokens such as `fill="{{mark}}"`. Keep mask colors as they are.
2. Create `src/brands/<brand>.ts` exporting a `Brand` with one `Artwork` per SVG: slots, presets, default preset, source note.
3. Register it in `BRANDS` in `src/brands/index.ts` and add its id to `BrandId` in `src/brands/types.ts`.
4. Run `pnpm test`: every artwork and preset is rendered and checked.

## Export from the terminal

```bash
pnpm export --list
pnpm export --brand lomi --preset night --out ./exports
pnpm export --artwork lomi-wordmark --preset ocean --png 1024,512 --out ./exports
pnpm export --brand alize --transparent --no-png
```

SVG is always written. PNG uses `@resvg/resvg-js` (installed as a dev dependency).
