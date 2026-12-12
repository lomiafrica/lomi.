#!/usr/bin/env node

/**
 * Deploy-drift checker: does every Railway service / Cloudflare worker match
 * the latest `main` commit of the repo it deploys from?
 *
 * The comparison is SHA-vs-SHA. Two inputs:
 *   1. expected  — from GitHub: `repo@branch -> latest commit SHA` (fetched via `gh`).
 *   2. actual    — from the platform: what SHA is currently deployed (Railway
 *                  deployment commit, Cloudflare deployed version/annotation).
 *
 * Modes:
 *   node tooling/hygiene/drift.mjs report <repos.json>            # expected only
 *   node tooling/hygiene/drift.mjs check <expected.json> <actual.json>   # diff
 *
 * `actual.json` is produced by the live-probe (agent uses Railway/Cloudflare
 * MCP, or `railway`/`wrangler` CLIs) with this shape:
 *   { "railway": [ { "service": "API", "repo": "lomiafrica/api", "branch": "main", "sha": "abc123" } ],
 *     "cloudflare": [ { "worker": "website", "repo": "lomiafrica/website", "branch": "main", "sha": "abc123" } ] }
 *
 * A missing `sha` (platform does not expose it) is reported as UNKNOWN, not drift.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const [mode, expectedFile, actualFile] = process.argv.slice(2);

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function gh(args) {
  const r = spawnSync("gh", args, { stdio: ["ignore", "pipe", "inherit"] });
  return r.status === 0 ? r.stdout.toString().trim() : null;
}

// Fetch latest commit SHA for repo@branch from GitHub.
function latestCommitSha(repo, branch = "main") {
  const sha = gh(["api", `repos/${repo}/commits/${branch}`, "--jq", ".sha"]);
  return sha;
}

// Build `expected` from repos.json: every repo + its latest main SHA.
function buildExpected(manifestFile) {
  const manifest = readJson(manifestFile);
  const expected = { repos: {} };
  const addRepo = (full, branch = "main") => {
    const sha = latestCommitSha(full, branch);
    expected.repos[full] = sha
      ? { sha, branch }
      : { sha: null, error: "unreachable" };
    console.error(`  ${full}  ${sha ?? "??"}`);
  };
  for (const org of manifest.orgs) {
    for (const repo of org.repos) addRepo(`${org.owner}/${repo.name}`);
  }
  if (manifest.umbrella?.repo) addRepo(manifest.umbrella.repo);
  return expected;
}

function check(expectedFile, actualFile) {
  const expected = readJson(expectedFile);
  const actual = readJson(actualFile);
  const rows = [];
  let drift = 0;

  const platforms = [
    ["railway", "service", "Railway"],
    ["cloudflare", "worker", "Cloudflare"],
  ];

  for (const [key, idField, label] of platforms) {
    for (const item of actual[key] ?? []) {
      const repo = item.repo;
      const want = expected.repos?.[repo]?.sha;
      const have = item.sha || null;
      let status;
      if (!have) status = "UNKNOWN";
      else if (!want) status = "UNKNOWN-REPO";
      else if (have === want) status = "OK";
      else status = "DRIFT";
      if (status === "DRIFT") drift++;
      rows.push({ platform: label, id: item[idField], repo, branch: item.branch ?? "main", deployed: have, latest: want ?? null, status });
    }
  }

  const w = (s, n = 0) => s.padEnd(n);
  console.log(`\n${w("PLATFORM", 10)} ${w("ID", 16)} ${w("REPO", 34)} ${w("STATUS", 8)} deployed               latest`);
  for (const r of rows) {
    console.log(
      `${w(r.platform, 10)} ${w(r.id, 16)} ${w(r.repo, 34)} ${w(r.status, 8)} ${w(r.deployed ?? "-", 22)} ${r.latest ?? "-"}`,
    );
  }
  console.log(`\n${rows.length} deployments checked, ${drift} drifting.`);
  if (drift) process.exit(2);
}

if (mode === "report") {
  if (!expectedFile) {
    console.error("usage: drift.mjs report <repos.json>");
    process.exit(1);
  }
  console.error("=== latest commits (expected) ===");
  const expected = buildExpected(expectedFile);
  console.error("\nDone. JSON written to stdout.");
  process.stdout.write(JSON.stringify(expected, null, 2) + "\n");
} else if (mode === "check") {
  if (!expectedFile || !actualFile) {
    console.error("usage: drift.mjs check <expected.json> <actual.json>");
    process.exit(1);
  }
  check(expectedFile, actualFile);
} else {
  console.error("usage: drift.mjs report <repos.json>  |  drift.mjs check <expected.json> <actual.json>");
  process.exit(1);
}