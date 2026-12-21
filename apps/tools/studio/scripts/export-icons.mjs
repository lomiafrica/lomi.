#!/usr/bin/env node
/**
 * CLI export for studio.
 *
 *   pnpm export --brand lomi --preset night --out ./exports
 *   pnpm export --artwork lomi-wordmark --preset ocean --png 1024,512,180,32
 *   pnpm export --list
 *
 * Bundles the TypeScript engine with Vite (already installed) and renders SVG,
 * plus PNG through @resvg/resvg-js when it is installed.
 */
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseArgs(argv) {
  const args = { png: "1024,512,180,32", out: "./exports" };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--") continue;
    if (a === "--list" || a === "--help" || a === "-h") args[a.replace(/^-+/, "")] = true;
    else if (a.startsWith("--")) args[a.slice(2)] = argv[++i];
  }
  return args;
}

async function loadEngine() {
  const outDir = path.join(ROOT, "node_modules", ".studio-cli");
  await build({
    root: ROOT,
    configFile: path.join(ROOT, "vite.config.ts"),
    logLevel: "error",
    build: {
      ssr: path.join(ROOT, "src", "engine", "cli.ts"),
      outDir,
      emptyOutDir: true,
      minify: false,
      rollupOptions: { output: { entryFileNames: "cli.mjs", format: "es" } },
    },
  });
  const mod = await import(pathToFileURL(path.join(outDir, "cli.mjs")).href + "?t=" + Date.now());
  rmSync(outDir, { recursive: true, force: true });
  return mod;
}

const args = parseArgs(process.argv.slice(2));
if (args.help || args.h) {
  console.log("Usage: pnpm export [--brand lomi|nomad|alize] [--artwork <id>] [--preset <id>] [--out dir] [--png 1024,512] [--no-png] [--padding 0.1] [--transparent]");
  process.exit(0);
}
const engine = await loadEngine();

if (args.list) {
  for (const art of engine.ARTWORKS) {
    console.log(art.id.padEnd(20), art.brand.padEnd(6), art.presets.map((p) => p.id).join(", "));
  }
  process.exit(0);
}

let targets = engine.ARTWORKS;
if (args.artwork) targets = targets.filter((a) => a.id === args.artwork);
else if (args.brand) targets = targets.filter((a) => a.brand === args.brand);
if (targets.length === 0) {
  console.error("No artwork matched. Use --list to see ids.");
  process.exit(1);
}

const outDir = path.resolve(process.cwd(), args.out);
mkdirSync(outDir, { recursive: true });
const pngSizes = args["no-png"] ? [] : String(args.png).split(",").map(Number).filter((n) => n > 0);

let Resvg = null;
if (pngSizes.length) {
  try {
    ({ Resvg } = await import("@resvg/resvg-js"));
  } catch {
    console.warn("PNG skipped: @resvg/resvg-js is not installed (pnpm install). SVG files are still written.");
  }
}

for (const artwork of targets) {
  const presetId = args.preset && artwork.presets.some((p) => p.id === args.preset) ? args.preset : artwork.defaultPreset;
  if (args.preset && presetId !== args.preset) {
    console.warn(artwork.id + ": no preset '" + args.preset + "', using " + presetId);
  }
  const svg = engine.renderArtwork(artwork.id, presetId, {
    padding: args.padding != null ? Number(args.padding) : undefined,
    transparent: Boolean(args.transparent),
    idPrefix: "export",
  });
  const base = artwork.id + "-" + presetId;
  writeFileSync(path.join(outDir, base + ".svg"), svg);
  const written = [base + ".svg"];
  if (Resvg) {
    for (const size of pngSizes) {
      const png = new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
      writeFileSync(path.join(outDir, base + "-" + size + ".png"), png);
      written.push(base + "-" + size + ".png");
    }
  }
  console.log(artwork.id + " [" + presetId + "] -> " + written.join(", "));
}
console.log("Done: " + outDir);
