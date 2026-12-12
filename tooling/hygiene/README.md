# Hygiene & deploy-drift tooling

Cross-repo checks (typecheck/tsc, lint, anti-slop, types, format, knip) and a
Railway/Cloudflare "does deployed match latest main" checker. Lives under
`tooling/hygiene/`, driven by `repos.json`.

## Commands

```bash
# Everything (all repos in repos.json, all checks)
node tooling/hygiene/hygiene.mjs

# One check only
node tooling/hygiene/hygiene.mjs --check lint
node tooling/hygiene/hygiene.mjs --check typecheck

# One owner / one repo
node tooling/hygiene/hygiene.mjs --owner princemuichkine
node tooling/hygiene/hygiene.mjs --repo koumbi-saleh

# Fix mode (lint:fix / format:fix)
node tooling/hygiene/hygiene.mjs --fix
```

Manager detection: pnpm when `pnpm-lock.yaml` is present, otherwise npm.
Repos with `"checks": []` in `repos.json` are hold-outs (skipped until wired).
A repo not checked out locally is reported `not-checked-out` and skipped.

## Deploy-drift check

Two steps: gather the "expected" (latest main SHA per repo from GitHub), then
gather the "actual" (what each Railway service / Cloudflare worker deploys),
then diff.

```bash
# 1. expected (uses gh)
node tooling/hygiene/drift.mjs report repos.json > expected.json

# 2. actual — produced by the agent via the Railway/Cloudflare MCP connectors,
#    or by hand via `railway`/`wrangler` CLI. Shape:
#    { "railway":  [ { "service","repo","branch","sha" } ],
#      "cloudflare": [ { "worker","repo","branch","sha" } ] }

# 3. diff (exit 2 on drift, 0 clean, 1 no-drift-but-unknown)
node tooling/hygiene/drift.mjs check expected.json actual.json
```

Railway exposes `meta.commitHash` on deployments, so the comparison is exact.
Cloudflare Workers do not expose a git SHA as a first-class field; a worker
only reports a version id / uploaded timestamp. For workers the checker reports
`UNKNOWN` unless the app embeds its SHA (deployment annotation), so a missing
SHA is never reported as drift.

## Branch protection audit & apply

Enforces PR-only shipping (`enforce_admins=true`, PR required, `approving_reviews=0`,
no force pushes, no branch deletion) across every active repo under `lomiafrica`
and `princemuichkine`.

```bash
# Read-only audit across all active repos (exits 2 if any protectable repo is unprotected)
node tooling/hygiene/protect-branches.mjs --audit

# Apply to all active repos (re-run after upgrading lomiafrica org to GitHub Team)
node tooling/hygiene/protect-branches.mjs --apply
node tooling/hygiene/protect-branches.mjs --apply --owner lomiafrica
```

## GitHub Action

`hygiene.yml` (workflow_dispatch + Monday 04:00 UTC cron) runs install +
typecheck + lint + format-check across the repo matrix with `fail-fast: false`
and per-repo isolation. Deliberately not on every push.