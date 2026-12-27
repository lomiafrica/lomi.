# lomi. Studio

Brand asset workbench and motion lab for **lomi.**, **Nomad**, **Alizé**, and **Incorporate**.

## Brands & Artworks

- **lomi.** — Full catalog of production marks, app icons, wordmarks, and lockups:
  - `lomi-icon` (Production 3-path Icon, exact `website/src/app/icon.svg` geometry)
  - `lomi-app-icon` (iOS / Dashboard / Terminal App Icon at 51.5% safe-zone scale)
  - `lomi-dashboard-icon` (Dashboard Blue `#2563EB` / `#326FDA` → `#0F3F9A` App Icon)
  - `lomi-favicon` (Monochrome / Tight-crop Favicon)
  - `lomi-legacy` (Legacy 3-nested-L geometric mark from `core` Brand sources)
  - `lomi-wordmark` (Full `lomi.` wordmark with independent letter & period colors)
  - `lomi-wordmark-tile` (Square `lomi.` wordmark tile matching `website/public/logo.webp`)
  - `lomi-lockup` (Horizontal icon + wordmark lockup with independent icon tile, icon, text, accent, and canvas colors)
  - `lomi-stacked` (Vertical icon + wordmark lockup)
  - **Élan** — Interactive Animation Lab for the `lomi.` icon (10 moods, 5 choreographed plays, live color/background controls, SVG frame export)
- **Nomad** — Day, Night, Dusk, Monogram, Wordmark, Lockup, plus the **Nomad Animation Lab** (12 moods, 4 choreographed plays)
- **Alizé** — Icon, Ring, Wordmark, Lockup, Card + Icon, plus **Souffle** (Interactive Animation Lab for the 20-segment Alizé trade-wind circle: 10 moods, 5 choreographed plays, live color/background controls, SVG frame export)
- **Incorporate** (`Incorporate by lomi.`) — Built around the exact `lomi.` Dashboard Blue (`#2563EB`, `#326FDA` → `#0F3F9A`) for cross-app consistency:
  - `incorporate-icon` (Portique App Icon)
  - `incorporate-monogram` (Monogramme I)
  - `incorporate-charte` (Charte / Document — `incorporate-ios` icon)
  - `incorporate-seuil` (Seuil / Threshold)
  - `incorporate-wordmark` (Official `Incorporate` wordmark, same custom letterforms as `lomi.`)
  - `incorporate-lockup` (Horizontal Icon + Wordmark lockup)

## Color Controls (UI & CLI)

Every brand and artwork supports independent color customization:
- `--mark <hex>` — primary icon / logo mark
- `--accent <hex>` — orb, period, crest, or secondary accent
- `--text <hex>` — wordmark / lockup text
- `--icon-bg <hex>` — lockup icon tile background (disable tile with `--no-icon-tile`)
- `--bg <hex>`, `--bg-mid <hex>`, `--bg-end <hex>` — canvas / background solid or gradient
- `--no-gradient`, `--transparent`

## Scripts

```bash
pnpm dev        # local workbench
pnpm typecheck  # tsc --noEmit
pnpm test       # vitest run
pnpm build      # production build
pnpm export --brand incorporate --preset dashboard-blue --png 512
```

## Deploy

The studio is served at **https://studio.lomihq.com** by the Cloudflare Worker
`studio` (static assets, `wrangler.jsonc`). Every push to `main` that touches
`apps/tools/studio/**` redeploys it through `.github/workflows/app-deploy-studio.yml`;
the workflow can also be run by hand (workflow_dispatch). `public/_headers` sets
long-lived caching for hashed assets and `no-cache` for the HTML shell.
