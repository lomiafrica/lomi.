#!/usr/bin/env node

/**
 * Install a monorepo app plus `@lomi./` packages for CI.
 *
 * Root `package.json` / `pnpm-lock.yaml` are gitignored (local anti-slop),
 * so Git clones and umbrella uploads cannot `pnpm install` at the repo root.
 * Docs/website use `file:../../packages/*` and must pass `--ignore-workspace`
 * so the parent `pnpm-workspace.yaml` does not swallow the install.
 * Admin/dashboard use `workspace:*`; the installer rewrites those to `file:`
 * for this run so CI does not need a root workspace.
 * Website also links apps/website/node_modules/next to the upload root:
 * Next resolves next/package.json from cwd, not the app directory.
 * Source-only packages (@lomi./ui) still get their own install: Next compiles
 * those package sources and cannot see the app node_modules tree. Docs keeps
 * pnpm for that install (npm 10 `--omit=peer` crashes with edgesOut on Node
 * 22, and a restored `.pnpm` tree from cache makes it worse). Website/admin
 * npm deploys still use `npm install --omit=dev --omit=peer`. pnpm source-only
 * installs pass `--config.auto-install-peers` from the lockfile so a frozen
 * CI install does not die on ERR_PNPM_LOCKFILE_CONFIG_MISMATCH.
 * Keep `@types/react` / `@types/react-dom` in pay `dependencies` so checkout
 * typecheck can resolve `react` next to the nested runtime copy lucide pulls.
 * Keep `date-fns` in UI `dependencies` so Vite can resolve react-day-picker.
 * After a source-only UI install, drop nested `react` / `react-dom` and
 * leaked React 18 `@types/react`, then symlink the consuming app's React
 * (and its `@types/react`) into `packages/ui/node_modules`. TypeScript
 * resolves `react` from the UI file, not from `apps/<app>/node_modules`,
 * so a strip without the relink leaves storefront/checkout/admin/dashboard
 * unable to find a module. Do not strip those from pay.
 *
 * Usage: node tooling/scripts/install-app-with-packages.mjs <app-dir>
 *   e.g. node tooling/scripts/install-app-with-packages.mjs apps/docs
 */

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isJsString } from "./lib/js-guards.mjs";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

const PACKAGE_INSTALL_ORDER = [
  "packages/shared",
  "packages/ui",
  "packages/queries",
  "packages/nomad",
  "packages/receipt-pdf",
  "packages/pay",
];

const FILE_SPEC_TO_DIR = {
  "@lomi./shared": "packages/shared",
  "@lomi./ui": "packages/ui",
  "@lomi./queries": "packages/queries",
  "@lomi./nomad": "packages/nomad",
  "@lomi./receipt-pdf": "packages/receipt-pdf",
  "@lomi./pay": "packages/pay",
};

function run(command, args, cwd) {
  console.log(
    `==> (${path.relative(ROOT, cwd) || "."}) ${command} ${args.join(" ")}`,
  );
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    env: process.env,
  });
  const status = result.status ?? 1;
  if (status !== 0) process.exit(status);
}

function readPackage(dir) {
  return JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
}

function dependencyMap(pkg) {
  return { ...pkg.dependencies, ...pkg.devDependencies };
}

function neededPackageDirs(pkg) {
  const deps = dependencyMap(pkg);
  return PACKAGE_INSTALL_ORDER.filter((dir) => {
    const name = Object.keys(FILE_SPEC_TO_DIR).find(
      (key) => FILE_SPEC_TO_DIR[key] === dir,
    );
    return Boolean(name && deps[name]);
  });
}

function useNpm(appRel) {
  return false;
}

function rewritePnpmScriptsForNpm(appDir) {
  const pkgPath = path.join(appDir, "package.json");
  const pkg = readPackage(appDir);
  if (!pkg.scripts) return;
  let changed = false;
  for (const [name, script] of Object.entries(pkg.scripts)) {
    if (!isJsString(script) || !/\bpnpm\s/.test(script)) continue;
    pkg.scripts[name] = script
      .replace(/\bpnpm exec\s+/g, "npx ")
      .replace(/\bpnpm\s+/g, "npm run ");
    changed = true;
  }
  if (!changed) return;
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log(
    `==> rewrote pnpm scripts to npm run in ${path.relative(ROOT, pkgPath)}`,
  );
}

function pathExists(p) {
  try {
    lstatSync(p);
    return true;
  } catch {
    return false;
  }
}

function hoistNodeModules(fromDir) {
  const fromNm = path.join(fromDir, "node_modules");
  if (!existsSync(fromNm)) return;
  const toNm = path.join(ROOT, "node_modules");
  mkdirSync(toNm, { recursive: true });
  for (const name of readdirSync(fromNm)) {
    if (name.startsWith(".")) continue;
    const from = path.join(fromNm, name);
    const to = path.join(toNm, name);
    if (name.startsWith("@")) {
      mkdirSync(to, { recursive: true });
      for (const child of readdirSync(from)) {
        const childTo = path.join(to, child);
        if (pathExists(childTo)) continue;
        symlinkSync(path.join(from, child), childTo);
      }
      continue;
    }
    if (pathExists(to)) continue;
    symlinkSync(from, to);
  }
  console.log(
    `==> hoisted ${path.relative(ROOT, fromNm) || "node_modules"} -> node_modules`,
  );
}

function hoistNextToRepoRoot(appRel) {
  const from = path.join(ROOT, appRel, "node_modules", "next");
  if (!existsSync(path.join(from, "package.json"))) {
    console.error(`next was not installed at ${path.relative(ROOT, from)}`);
    process.exit(1);
  }
  const toDir = path.join(ROOT, "node_modules");
  const to = path.join(toDir, "next");
  mkdirSync(toDir, { recursive: true });
  rmSync(to, { recursive: true, force: true });
  symlinkSync(from, to);
  console.log(`==> linked node_modules/next -> ${path.relative(ROOT, from)}`);
}

function wipeCachedNodeModules(dir) {
  if (!process.env.CI) return;
  const nm = path.join(dir, "node_modules");
  if (!existsSync(nm)) return;
  rmSync(nm, { recursive: true, force: true });
  console.log(`==> removed cached ${path.relative(ROOT, nm)}`);
}

/**
 * CI restores `apps/<app>/node_modules` from a lockfile-keyed cache.
 * `file:` specs do not change when a new module is added to `@lomi./ui`,
 * so npm keeps the stale copy and Turbopack cannot resolve it. Drop the
 * scoped packages so the next install recopies them from `packages/`.
 */
function wipeCachedLomiPackages(dir) {
  if (!process.env.CI) return;
  const scoped = path.join(dir, "node_modules", "@lomi.");
  if (!existsSync(scoped)) return;
  rmSync(scoped, { recursive: true, force: true });
  console.log(`==> removed cached ${path.relative(ROOT, scoped)}`);
}

function installDeps(appRel, dir, { frozen }) {
  if (useNpm(appRel)) {
    const args = ["install", "--ignore-scripts", "--include=dev"];
    if (appRel === "apps/docs") args.push("--legacy-peer-deps");
    run("npm", args, dir);
    return;
  }
  // Apps that ship their own pnpm-workspace.yaml (website/checkout/docs/…)
  // keep overrides + allowBuilds there. `--ignore-workspace` drops that file
  // and then frozen installs fail (overrides mismatch / ignored esbuild builds).
  // Only ignore a parent workspace when this directory has no local one.
  // pnpm 12 fails the install when build scripts are pending approval; allow
  // the toolchain packages CI always needs (esbuild via tsx, etc.). `--allow-build`
  // does not exist on pnpm 10 (docs), so gate it on the running major version.
  const args = ["install"];
  const major = pnpmMajorVersion(dir);
  if (major >= 12) {
    const disallowed = disallowedBuildsFromWorkspace(dir);
    for (const pkg of [
      "esbuild",
      "workerd",
      "sharp",
      "unrs-resolver",
      "@parcel/watcher",
      "@swc/core",
      // core-js (via jspdf/canvg in the dashboard) only prints a funding banner,
      // but pnpm 12 fails the install on any unapproved build script.
      "core-js",
    ]) {
      if (!disallowed.has(pkg)) {
        args.push(`--allow-build=${pkg}`);
      }
    }
  }
  if (!existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
    args.push("--ignore-workspace");
  }
  if (frozen && existsSync(path.join(dir, "pnpm-lock.yaml"))) {
    args.push("--frozen-lockfile");
  } else {
    args.push("--no-frozen-lockfile");
  }
  run("pnpm", args, dir);
}

/**
 * pnpm 12 exits ERR_PNPM_OVERRIDING_IGNORED_BUILT_DEPENDENCIES if a CLI
 * `--allow-build=<pkg>` flag conflicts with a local `pnpm-workspace.yaml`
 * that explicitly disables `<pkg>` under `allowBuilds` or
 * `ignoredBuiltDependencies`. Respect the local workspace's opt-outs.
 */
function disallowedBuildsFromWorkspace(dir) {
  const disallowed = new Set();
  const wsPath = path.join(dir, "pnpm-workspace.yaml");
  if (!existsSync(wsPath)) return disallowed;
  let section = null;
  for (const rawLine of readFileSync(wsPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "");
    if (!line.trim()) continue;
    const topMatch = /^([A-Za-z0-9_-]+):\s*$/.exec(line);
    if (topMatch) {
      section = topMatch[1];
      continue;
    }
    if (!/^\s/.test(line)) {
      section = null;
      continue;
    }
    if (section === "allowBuilds") {
      const m = /^\s+['"]?([^'":\s]+)['"]?\s*:\s*false\s*$/.exec(line);
      if (m) disallowed.add(m[1]);
    } else if (section === "ignoredBuiltDependencies") {
      const m = /^\s*-\s*['"]?([^'":\s]+)['"]?\s*$/.exec(line);
      if (m) disallowed.add(m[1]);
    }
  }
  return disallowed;
}

function pnpmMajorVersion(dir) {
  // The version that will actually run inside this directory: the app's own
  // packageManager field wins (pnpm self-switches / corepack shims), so a job
  // on pnpm 12 must not hand pnpm-12-only flags to a pnpm 10 app.
  try {
    const pkg = JSON.parse(
      readFileSync(path.join(dir, "package.json"), "utf8"),
    );
    if (
      Object.prototype.toString.call(pkg.packageManager) === "[object String]"
    ) {
      const declared = /^pnpm@(\d+)/.exec(pkg.packageManager);
      if (declared) return Number(declared[1]);
    }
  } catch {
    // No readable package.json: fall back to the ambient pnpm below.
  }
  const result = spawnSync("pnpm", ["--version"], {
    encoding: "utf8",
    env: process.env,
  });
  const text = `${result.stdout || ""}${result.stderr || ""}`.trim();
  const match = /^(\d+)/.exec(text);
  return match ? Number(match[1]) : 0;
}

function stripLeakedReactTypes(dir) {
  if (path.relative(ROOT, dir) !== "packages/ui") return;
  const targets = [
    path.join(dir, "node_modules", "@types", "react"),
    path.join(dir, "node_modules", "@types", "react-dom"),
    path.join(dir, "node_modules", "react"),
    path.join(dir, "node_modules", "react-dom"),
  ];
  for (const target of targets) {
    if (!existsSync(target)) continue;
    rmSync(target, { recursive: true, force: true });
    console.log(`==> removed leaked ${path.relative(ROOT, target)}`);
  }
}

/**
 * Next typechecks `@lomi./ui` sources as files under `packages/ui`.
 * Module resolution starts there, so the app's React is invisible
 * until it is linked into the UI tree.
 */
function linkAppReactIntoUi(appRel) {
  const uiNm = path.join(ROOT, "packages", "ui", "node_modules");
  const appNm = path.join(ROOT, appRel, "node_modules");
  if (!existsSync(path.join(ROOT, "packages", "ui", "package.json"))) return;
  if (!existsSync(appNm)) return;

  mkdirSync(uiNm, { recursive: true });
  for (const name of ["react", "react-dom"]) {
    const from = path.join(appNm, name);
    const to = path.join(uiNm, name);
    if (!existsSync(from)) continue;
    rmSync(to, { recursive: true, force: true });
    symlinkSync(from, to);
    console.log(
      `==> linked packages/ui/node_modules/${name} -> ${path.relative(ROOT, from)}`,
    );
  }

  mkdirSync(path.join(uiNm, "@types"), { recursive: true });
  for (const name of ["react", "react-dom"]) {
    const from = path.join(appNm, "@types", name);
    const to = path.join(uiNm, "@types", name);
    if (!existsSync(from)) continue;
    rmSync(to, { recursive: true, force: true });
    symlinkSync(from, to);
    console.log(
      `==> linked packages/ui/node_modules/@types/${name} -> ${path.relative(ROOT, from)}`,
    );
  }
}

function lockfileAutoInstallPeers(dir) {
  const lockPath = path.join(dir, "pnpm-lock.yaml");
  if (!existsSync(lockPath)) return false;
  const head = readFileSync(lockPath, "utf8").slice(0, 500);
  const match = head.match(/autoInstallPeers:\s*(true|false)/);
  return match?.[1] === "true";
}

function installSourceOnlyPackage(appRel, dir) {
  wipeCachedNodeModules(dir);
  if (useNpm(appRel)) {
    run(
      "npm",
      ["install", "--ignore-scripts", "--omit=dev", "--omit=peer"],
      dir,
    );
    stripLeakedReactTypes(dir);
    return;
  }
  // CI freezes the lockfile. The peer flag has to match settings.autoInstallPeers
  // or pnpm exits ERR_PNPM_LOCKFILE_CONFIG_MISMATCH (@lomi./ui is false, pay is true).
  const peers = lockfileAutoInstallPeers(dir);
  const args = ["install", "--ignore-workspace", "--ignore-scripts", "--prod"];
  if (pnpmMajorVersion(dir) >= 12) {
    args.push("--allow-build=esbuild", "--allow-build=sharp");
  }
  args.push(`--config.auto-install-peers=${peers}`);
  if (!existsSync(path.join(dir, "pnpm-lock.yaml"))) {
    args.push("--no-frozen-lockfile");
  }
  run("pnpm", args, dir);
  stripLeakedReactTypes(dir);
}

function runBuildScript(appRel, dir) {
  if (useNpm(appRel)) {
    run("npm", ["run", "build"], dir);
    return;
  }
  run("pnpm", ["run", "build"], dir);
}

function rewriteWorkspaceSpecsToFile(appDir) {
  const pkgPath = path.join(appDir, "package.json");
  const pkg = readPackage(appDir);
  let changed = false;
  for (const field of ["dependencies", "devDependencies"]) {
    const deps = pkg[field];
    if (!deps) continue;
    for (const [name, spec] of Object.entries(deps)) {
      if (!String(spec).startsWith("workspace:")) continue;
      const dir = FILE_SPEC_TO_DIR[name];
      if (!dir) {
        console.error(`no file: mapping for workspace dep ${name}`);
        process.exit(1);
      }
      let rel = path.relative(appDir, path.join(ROOT, dir));
      if (!rel.startsWith(".")) rel = `./${rel}`;
      deps[name] = `file:${rel}`;
      changed = true;
    }
  }
  if (!changed) return { pkg, rewritten: false };
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log(
    `==> rewrote workspace:* to file: in ${path.relative(ROOT, pkgPath)}`,
  );
  return { pkg, rewritten: true };
}

function linkNestedFilePackages(appDir) {
  const pkg = readPackage(appDir);
  const deps = dependencyMap(pkg);
  for (const spec of Object.values(deps)) {
    const match = /^file:packages\/([^/]+)$/.exec(String(spec));
    if (!match) continue;
    const pkgName = match[1];
    const target = path.join(ROOT, "packages", pkgName);
    if (!existsSync(path.join(target, "package.json"))) {
      console.error(
        `missing ${path.relative(ROOT, target)} for nested file: spec`,
      );
      process.exit(1);
    }
    const destDir = path.join(appDir, "packages");
    const dest = path.join(destDir, pkgName);
    mkdirSync(destDir, { recursive: true });
    rmSync(dest, { recursive: true, force: true });
    symlinkSync(target, dest);
    console.log(
      `==> linked ${path.relative(ROOT, dest)} -> ${path.relative(ROOT, target)}`,
    );
  }
}

/**
 * npm `file:` copies can stay stale (lockfile-keyed CI cache, or a
 * packed tarball keyed by package version). Point every `@lomi.` file:
 * dep at the uploaded `packages/` tree so Turbopack sees new modules.
 */
function linkFilePackagesIntoNodeModules(destDir, pkg) {
  const deps = dependencyMap(pkg);
  for (const [name, spec] of Object.entries(deps)) {
    const rel = FILE_SPEC_TO_DIR[name];
    if (!rel) continue;
    const specText = String(spec);
    if (!specText.startsWith("file:") && !specText.startsWith("workspace:")) {
      continue;
    }
    const target = path.join(ROOT, rel);
    if (!existsSync(path.join(target, "package.json"))) {
      console.error(`missing ${path.relative(ROOT, target)} for ${name}`);
      process.exit(1);
    }
    const dest = path.join(destDir, "node_modules", name);
    mkdirSync(path.dirname(dest), { recursive: true });
    rmSync(dest, { recursive: true, force: true });
    symlinkSync(target, dest);
    console.log(
      `==> linked ${path.relative(ROOT, dest)} -> ${path.relative(ROOT, target)}`,
    );
  }
}

function installFileApp(appRel, pkg, { frozen }) {
  const appDir = path.join(ROOT, appRel);
  for (const rel of neededPackageDirs(pkg)) {
    const dir = path.join(ROOT, rel);
    const packageJson = readPackage(dir);
    if (packageJson.scripts?.build) {
      installDeps(appRel, dir, { frozen: false });
      runBuildScript(appRel, dir);
    } else {
      // Source-only packages still need runtime deps (clsx, radix, pay
      // React types). Peer install follows the lockfile. Strip nested react
      // and leaked React 18 types from UI only.
      installSourceOnlyPackage(appRel, dir);
    }
    hoistNodeModules(dir);
  }

  // pnpm resolves file:packages/* before preinstall, so the nested
  // folders must exist before the app install starts.
  linkNestedFilePackages(appDir);
  wipeCachedLomiPackages(appDir);
  wipeCachedLomiPackages(ROOT);
  installDeps(appRel, appDir, { frozen });
  linkFilePackagesIntoNodeModules(appDir, pkg);
  linkFilePackagesIntoNodeModules(ROOT, pkg);
  hoistNodeModules(appDir);
}

function main() {
  const appRel = process.argv[2];
  if (!appRel) {
    console.error(
      "usage: node tooling/scripts/install-app-with-packages.mjs <app-dir>",
    );
    process.exit(2);
  }

  const appDir = path.join(ROOT, appRel);
  if (!existsSync(path.join(appDir, "package.json"))) {
    console.error(`missing ${appRel}/package.json`);
    process.exit(1);
  }

  const { pkg, rewritten } = rewriteWorkspaceSpecsToFile(appDir);
  if (useNpm(appRel) && (appRel === "apps/website" || appRel === "apps/docs")) {
    rewritePnpmScriptsForNpm(appDir);
  }
  installFileApp(appRel, pkg, { frozen: !rewritten });
  linkAppReactIntoUi(appRel);
  if (
    useNpm(appRel) &&
    (appRel === "apps/website" ||
      appRel === "apps/docs" ||
      appRel === "apps/checkout" ||
      appRel === "apps/storefront" ||
      appRel === "apps/customers")
  ) {
    hoistNextToRepoRoot(appRel);
  }
}

main();
