#!/usr/bin/env node

/**
 * Audit or apply PR-only branch protection across all active (non-archived)
 * repositories under `lomiafrica` and `princemuichkine`.
 *
 * Policy applied to each repo's default branch:
 *   - Pull Request required before merge (`required_pull_request_reviews`)
 *   - `required_approving_review_count: 0` (solo-founder / agent friendly: blocks
 *     direct `git push` to `main` while allowing merge once review/checks pass)
 *   - `enforce_admins: true` (blocks direct `git push` even for admin tokens)
 *   - `allow_force_pushes: false`, `allow_deletions: false`
 *
 * Note: GitHub Free org plans return HTTP 403 on private org repos. Those are
 * reported as `PLAN-BLOCKED`; re-run with `--apply` right after upgrading
 * `lomiafrica` to GitHub Team.
 *
 * Usage:
 *   node tooling/hygiene/protect-branches.mjs [--audit | --apply] [--owner <lomiafrica|princemuichkine>]
 */
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const ownerIdx = args.indexOf("--owner");
const OWNER_FILTER = ownerIdx === -1 ? null : (args[ownerIdx + 1] ?? null);

const POLICY = JSON.stringify({
  required_status_checks: null,
  enforce_admins: true,
  required_pull_request_reviews: {
    dismiss_stale_reviews: false,
    require_code_owner_reviews: false,
    required_approving_review_count: 0,
  },
  restrictions: null,
  allow_force_pushes: false,
  allow_deletions: false,
});

function gh(ghArgs, input) {
  return execFileSync("gh", ghArgs, {
    encoding: "utf8",
    input,
    stdio: [input !== undefined ? "pipe" : "ignore", "pipe", "pipe"],
  }).trim();
}

function listActiveRepos() {
  const repos = [];
  if (!OWNER_FILTER || OWNER_FILTER === "lomiafrica") {
    const orgRepos = JSON.parse(
      gh(["api", "--paginate", "--slurp", "orgs/lomiafrica/repos?per_page=100"]),
    ).flat();
    for (const r of orgRepos) {
      if (r.archived) continue;
      repos.push({
        full_name: r.full_name,
        branch: r.default_branch,
        visibility: r.visibility,
      });
    }
  }
  if (!OWNER_FILTER || OWNER_FILTER === "princemuichkine") {
    const userRepos = JSON.parse(
      gh([
        "api",
        "--paginate",
        "--slurp",
        "user/repos?per_page=100&affiliation=owner",
      ]),
    ).flat();
    for (const r of userRepos) {
      if (r.archived || r.owner?.login !== "princemuichkine") continue;
      repos.push({
        full_name: r.full_name,
        branch: r.default_branch,
        visibility: r.visibility,
      });
    }
  }
  return repos.sort((a, b) => a.full_name.localeCompare(b.full_name));
}

function errorText(err) {
  const stderr =
    err && typeof err === "object" && "stderr" in err ? String(err.stderr) : "";
  const message =
    err && typeof err === "object" && "message" in err
      ? String(err.message)
      : String(err);
  return (stderr || message).replace(/\s+/g, " ").trim();
}

function auditRepo(r) {
  try {
    const raw = gh([
      "api",
      `repos/${r.full_name}/branches/${r.branch}/protection`,
    ]);
    const p = JSON.parse(raw);
    const ok =
      Boolean(p.enforce_admins?.enabled) &&
      Boolean(p.required_pull_request_reviews) &&
      !p.allow_force_pushes?.enabled &&
      !p.allow_deletions?.enabled;
    return ok ? "PROTECTED" : "PARTIAL";
  } catch (err) {
    const msg = errorText(err);
    if (msg.includes("Upgrade to GitHub Pro") || msg.includes("403")) {
      return "PLAN-BLOCKED";
    }
    if (msg.includes("Branch not protected") || msg.includes("404")) {
      return "UNPROTECTED";
    }
    return `ERROR:${msg.slice(0, 80)}`;
  }
}

function applyRepo(r) {
  try {
    gh(
      [
        "api",
        "-X",
        "PUT",
        `repos/${r.full_name}/branches/${r.branch}/protection`,
        "--input",
        "-",
      ],
      POLICY,
    );
    return "PROTECTED";
  } catch (err) {
    const msg = errorText(err);
    if (msg.includes("Upgrade to GitHub Pro") || msg.includes("403")) {
      return "PLAN-BLOCKED";
    }
    if (msg.includes("Branch not found")) {
      return "EMPTY-REPO";
    }
    return `ERROR:${msg.slice(0, 80)}`;
  }
}

function main() {
  const repos = listActiveRepos();
  const counts = {
    PROTECTED: 0,
    UNPROTECTED: 0,
    PARTIAL: 0,
    "PLAN-BLOCKED": 0,
    "EMPTY-REPO": 0,
    ERROR: 0,
  };

  for (const r of repos) {
    const status = APPLY ? applyRepo(r) : auditRepo(r);
    const key = status.startsWith("ERROR:") ? "ERROR" : status;
    counts[key] = (counts[key] ?? 0) + 1;
    console.log(
      `${status.padEnd(14)} ${r.full_name.padEnd(42)} ${r.branch} (${r.visibility})`,
    );
  }

  console.log(
    `\nSummary (${APPLY ? "apply" : "audit"}): total=${repos.length} protected=${counts.PROTECTED} unprotected=${counts.UNPROTECTED} partial=${counts.PARTIAL} plan_blocked=${counts["PLAN-BLOCKED"]} errors=${counts.ERROR}`,
  );
  if (!APPLY && (counts.UNPROTECTED > 0 || counts.PARTIAL > 0 || counts.ERROR > 0)) {
    process.exit(2);
  }
  if (APPLY && counts.ERROR > 0) {
    process.exit(1);
  }
}

main();
