#!/usr/bin/env node

/**
 * Cross-repo hygiene runner.
 *
 * Runs tsc / lint / anti-slop / types / format (and knip) across the repos in
 * repos.json: the lomiafrica monorepo apps and Babacar's personal repos.
 *
 * Usage:
 *   node tooling/hygiene/hygiene.mjs [--check <name>] [--owner <owner>] [--repo <name>] [--fix] [--base <dir>]
 *
 * Examples:
 *   node tooling/hygiene/hygiene.mjs                    # everything
 *   node tooling/hygiene/hygiene.mjs --check lint       # only lint
 *   node tooling/hygiene/hygiene.mjs --owner princemuichkine
 *   node tooling/hygiene/hygiene.mjs --repo koumbi-saleh
 *   node tooling/hygiene/hygiene.mjs --fix              # lint:fix / format:fix / anti-slop write
 *
 * Detection: a repo uses pnpm when a pnpm-lock.yaml exists (any depth), else
 * npm. "umbrella" means the lomi. monorepo root, which exposes anti-slop/types
 * etc. via its own (gitignored) root package.json; those checks are only
 * attempted when the script exists.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");

const args = process.argv.slice(2);
function flag(name) {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? null : (args[i + 1] ?? "");
}

const CHECK_FILTER = flag("check");
const OWNER_FILTER = flag("owner");
const REPO_FILTER = flag("repo");
const FIX = args.includes("--fix");
const BASE = flag("base") || ROOT;

const MANIFEST = JSON.parse(readFileSync(path.join(HERE, "repos.json"), "utf8"));

// Which manager drives a checkout.
function managerOf(dir) {
  const walk = [dir];
  for (let depth = 0; depth < 4 && walk.length; depth++) {
    const next = [];
    for (const d of walk) {
      if (existsSync(path.join(d, "pnpm-lock.yaml"))) return "pnpm";
      if (existsSync(path.join(d, "package-lock.json"))) return "npm";
    }
  }
  return "npm";
}

function pkgScripts(dir) {
  const f = path.join(dir, "package.json");
  if (!existsSync(f)) return {};
  try {
    const p = JSON.parse(readFileSync(f, "utf8"));
    return p.scripts ?? {};
  } catch {
    return {};
  }
}

// Find the root of a repo (nearest dir with package.json + .git).
function repoRoot(dir) {
  let cur = dir;
  while (cur !== path.dirname(cur)) {
    if (existsSync(path.join(cur, "package.json")) && existsSync(path.join(cur, ".git"))) {
      return cur;
    }
    cur = path.dirname(cur);
  }
  return dir;
}

function run(cmd, cmdArgs, cwd) {
  console.log(`\n==> ${path.relative(BASE, cwd) || "."}  $ ${cmd} ${cmdArgs.join(" ")}`);
  const r = spawnSync(cmd, cmdArgs, { cwd, stdio: "inherit", env: process.env });
  return r.status ?? 1;
}

// Normalize requested check names -> actual script names per manager.
const CHECK_TO_SCRIPT = {
  typecheck: { pnpm: "typecheck", npm: "typecheck", fallback: { pnpm: "tsc", npm: "tsc" } },
  "tsc":    { pnpm: "tsc", npm: "tsc" },
  lint:     { pnpm: "lint", npm: "lint" },
  "lint:fix": { pnpm: "lint:fix", npm: "lint:fix" },
  format:   { pnpm: "format", npm: "format" },
  "format:fix": { pnpm: "format:fix", npm: "format:fix" },
  types:    { pnpm: "types", npm: "types", fallback: { pnpm: "types:generate", npm: "types:generate" } },
  "types:generate": { pnpm: "types:generate", npm: "types:generate" },
  knip:     { pnpm: "knip", npm: "knip" },
  antislop: { pnpm: "anti-slop", npm: "anti-slop" },
  test:     { pnpm: "test", npm: "test" },
};

function scriptFor(check, manager) {
  const entry = CHECK_TO_SCRIPT[check];
  if (!entry) return [check, null];
  const primary = entry[manager];
  if (primary) return [check, primary];
  return [check, null];
}

function resolveScriptName(check, manager) {
  const entry = CHECK_TO_SCRIPT[check];
  if (!entry) return check;
  const name = entry[manager] ?? (entry.fallback ? entry.fallback[manager] : null);
  return name ?? check;
}

function runChecks(cwd, manager, checks, label) {
  const scripts = pkgScripts(cwd);
  const failures = [];
  for (const check of checks) {
    if (CHECK_FILTER && check !== CHECK_FILTER) continue;
    const resolveFix = FIX ? `${check}:fix` : check;
    let name = resolveScriptName(resolveFix, manager);
    // anti-slop and types only exist at the umbrella root for lomi.
    if (!scripts[name]) {
      if (check === "tsc") {
        // Fall back to npx tsc --noEmit if no script and tsconfig exists.
        if (existsSync(path.join(cwd, "tsconfig.json"))) {
          name = "tsc";
          scripts[name] = "__npx__";
        } else {
          console.log(`  - ${label}: skip ${check} (no "${name}" script, no tsconfig)`);
          continue;
        }
      } else {
        console.log(`  - ${label}: skip ${check} (no "${name}" script)`);
        continue;
      }
    }
    const status =
      scripts[name] === "__npx__"
        ? (() => {
            const cmd = manager === "pnpm" ? "pnpm" : "npx";
            const cmdArgs = manager === "pnpm" ? ["exec", "tsc", "--noEmit"] : ["tsc", "--noEmit"];
            return run(cmd, cmdArgs, cwd);
          })()
        : run(manager, ["run", name], cwd);
    if (status !== 0) failures.push(`${label}:${check}`);
  }
  return failures;
}

function main() {
  const failures = [];
  const results = [];

  for (const org of MANIFEST.orgs) {
    if (OWNER_FILTER && org.owner !== OWNER_FILTER) continue;
    for (const repo of org.repos) {
      if (REPO_FILTER && repo.name !== REPO_FILTER) continue;
      const dir = repo.path ? path.join(BASE, repo.path) : null;
      const exists = dir && existsSync(dir);
      const checks = repo.checks ?? [];
      if (!exists || checks.length === 0) {
        const status = !exists ? "not-checked-out" : checks.length === 0 ? "hold-out" : "ok";
        console.log(`==> ${org.owner}/${repo.name} (${status})`);
        results.push({ repo: `${org.owner}/${repo.name}`, status });
        continue;
      }
      // Find the actual repo root (e.g. apps/dashboard is a git submodule).
      const root = repoRoot(dir);
      const manager = repo.manager === "auto" ? managerOf(root) : repo.manager;
      console.log(`\n==== ${org.owner}/${repo.name}  [${manager}]  ${path.relative(BASE, root)}`);
      const f = runChecks(root, manager, checks, `${org.owner}/${repo.name}`);
      if (f.length) failures.push(...f);
      results.push({ repo: `${org.owner}/${repo.name}`, status: f.length ? "failed" : "ok", manager });
    }
  }

  console.log("\n\n===== SUMMARY =====");
  for (const r of results) console.log(`  ${r.status.padEnd(18)} ${r.repo}${r.manager ? ` (${r.manager})` : ""}`);
  if (failures.length) {
    console.error(`\nFAILED: ${failures.join(", ")}`);
    process.exit(1);
  }
  console.log("\nAll good.");
}

main();