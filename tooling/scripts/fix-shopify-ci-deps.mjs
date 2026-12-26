#!/usr/bin/env node
/**
 * Repair the Shopify plugin install until lomiafrica/shopify fixes its own overrides.
 *
 * lomiafrica/shopify@662da5a ("enforce major-scoped overrides") added two blanket
 * pnpm overrides that break `pnpm build`:
 *   - `minimatch@<11.0.10: 11.0.10` lifts @remix-run/dev's minimatch 9 to 11,
 *     and minimatch 11 removed `makeRe`, so Remix flat routes throw
 *     "TypeError: minimatch.makeRe is not a function".
 *   - `react-router: >=7.18.3` lifts react-router-dom 6's react-router to 8,
 *     so the client build fails on a missing `UNSAFE_mapRouteProperties` export.
 *
 * This only touches the installed node_modules of one CI run. It never edits
 * the lockfile. Remove it once the plugin repo scopes those overrides.
 */
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const app = join(root, "apps/plugins/shopify");
const store = join(app, "node_modules/.pnpm");

if (!existsSync(store)) {
  console.error(`No pnpm store at ${store}. Install the Shopify plugin first.`);
  process.exit(1);
}

const MAKE_RE_COMPAT = `
// Added by lomi. CI (tooling/scripts/fix-shopify-ci-deps.mjs): minimatch 11 dropped
// makeRe, which @remix-run/dev flat routes still call. Emulate it with match().
if (typeof exports.makeRe !== "function") {
  const makeReCompat = (pattern, options) => {
    const mm = new exports.Minimatch(pattern, options);
    if (mm.comment || mm.empty) return false;
    return { test: (p) => mm.match(String(p)) };
  };
  exports.makeRe = makeReCompat;
  exports.minimatch.makeRe = makeReCompat;
}
`;

function storeEntries(prefix) {
  return readdirSync(store).filter((name) => name.startsWith(prefix));
}

function linkTarget(link) {
  try {
    if (!lstatSync(link).isSymbolicLink()) return null;
    return realpathSync(link);
  } catch {
    return null;
  }
}

// 1. minimatch 11 used by @remix-run/dev: restore makeRe.
let patched = 0;
for (const entry of storeEntries("@remix-run+dev@")) {
  const target = linkTarget(join(store, entry, "node_modules/minimatch"));
  if (!target) continue;
  const version = /minimatch@(\d+)\./.exec(target)?.[1];
  if (!version || Number(version) < 11) continue;
  for (const rel of ["dist/commonjs/index.js", "dist/esm/index.js"]) {
    const file = join(target, rel);
    if (!existsSync(file)) continue;
    const { readFileSync } = await import("node:fs");
    if (readFileSync(file, "utf8").includes("makeReCompat")) continue;
    if (rel.includes("esm")) continue; // Remix loads the CommonJS build.
    appendFileSync(file, MAKE_RE_COMPAT);
    patched += 1;
  }
}
console.log(`minimatch makeRe compat: patched ${patched} file(s)`);

// 2. react-router-dom 6 linked to react-router >= 7: point it back at 6.30.6.
const ROUTER_V6 = "6.30.6";
const broken = [];
for (const entry of readdirSync(store)) {
  const nm = join(store, entry, "node_modules");
  const link = join(nm, "react-router");
  const target = linkTarget(link);
  if (!target) continue;
  const major = Number(/react-router@(\d+)\./.exec(target)?.[1] ?? 0);
  const owner = /^(react-router-dom@|@remix-run\+react@)(\d+)\./.exec(entry);
  if (owner && owner[2] === "6" || entry.startsWith("@remix-run+react@2.")) {
    if (major >= 7) broken.push(link);
  }
}

if (broken.length > 0) {
  const dir = join(store, `react-router@${ROUTER_V6}_react@18.3.1`, "node_modules");
  const dest = join(dir, "react-router");
  if (!existsSync(dest)) {
    const tmp = mkdtempSync(join(tmpdir(), "react-router-"));
    execFileSync("npm", ["pack", `react-router@${ROUTER_V6}`, "--silent"], { cwd: tmp, stdio: "ignore" });
    execFileSync("tar", ["-xzf", `react-router-${ROUTER_V6}.tgz`], { cwd: tmp });
    mkdirSync(dir, { recursive: true });
    execFileSync("cp", ["-r", join(tmp, "package"), dest]);
    rmSync(tmp, { recursive: true, force: true });
  }
  for (const link of broken) {
    rmSync(link, { force: true });
    symlinkSync(dest, link);
  }
}
console.log(`react-router 6 links restored: ${broken.length}`);
