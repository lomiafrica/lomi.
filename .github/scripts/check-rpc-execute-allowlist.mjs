#!/usr/bin/env node
/**
 * Fail when public RPC EXECUTE grants drift in either of two ways:
 *   1. Overload mismatch: a function in `public` has multiple overloads where
 *      one overload is granted EXECUTE to `anon` or `authenticated` while a
 *      sibling overload is not (the exact failure mode that broke public
 *      receipts on `get_transaction_digital_deliverables(uuid)`).
 *   2. Missing public browser RPC grant: an RPC invoked by anonymous browser
 *      surfaces (`checkout`, `storefront`, `@lomi./queries/checkout-public`,
 *      `@lomi./pay`) is missing or lacks `anon` / `authenticated` EXECUTE.
 *
 * Usage:
 *   SUPABASE_DB_URL=... node .github/scripts/check-rpc-execute-allowlist.mjs
 *
 * Optional:
 *   PUBLIC_RPC_PATHS=comma,separated,files-or-dirs
 *
 * Exit 0 = clean. Exit 1 = grant drift. Exit 2 = infra / config error.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const dbUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
if (!dbUrl) {
  console.error(
    "::error::SUPABASE_DB_URL or DATABASE_URL is required for the RPC execute check",
  );
  process.exit(2);
}

const DEFAULT_PUBLIC_RPC_PATHS = [
  "apps/checkout/src",
  "apps/storefront/src",
  "packages/queries/src/checkout-public.ts",
  "packages/pay/src",
];

// Soft-fallback RPCs intentionally kept off `anon` for security hardening.
const NON_ANON_FALLBACK_RPCS = new Set([
  "get_merchant_from_organization",
]);

const scanPaths = (process.env.PUBLIC_RPC_PATHS || "")
  .split(",")
  .map((entry) => entry.trim())
  .filter(Boolean);
const targetPaths = scanPaths.length > 0 ? scanPaths : DEFAULT_PUBLIC_RPC_PATHS;

function runPsql(sql) {
  const result = spawnSync(
    "psql",
    [dbUrl, "-v", "ON_ERROR_STOP=1", "-t", "-A", "-F", "|", "-c", sql],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    console.error(result.stderr || result.stdout);
    process.exit(2);
  }
  return (result.stdout || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function collectSourceFiles(entryPath, out) {
  if (!existsSync(entryPath)) return;
  const stat = statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(ts|tsx|js|mjs)$/.test(entryPath) && !/\.test\.|\.spec\./.test(entryPath)) {
      out.push(entryPath);
    }
    return;
  }
  if (!stat.isDirectory()) return;
  for (const child of readdirSync(entryPath)) {
    if (child === "node_modules" || child === "dist" || child === "__tests__") {
      continue;
    }
    collectSourceFiles(path.join(entryPath, child), out);
  }
}

function extractPublicRpcNames(files) {
  const names = new Set();
  const rpcRe =
    /(?:\.rpc|callRpc|rpcJson|invokeRpc)\s*\(\s*(?:[A-Za-z_$][\w$.]*\s*,\s*)?["']([a-z][a-z0-9_]+)["']/g;
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    for (const match of content.matchAll(rpcRe)) {
      names.add(match[1]);
    }
  }
  return [...names].sort();
}

const problems = [];

// 1. Check overload EXECUTE consistency across all public functions.
const overloadRows = runPsql(`
WITH fns AS (
  SELECT
    p.proname AS name,
    pg_get_function_identity_arguments(p.oid) AS args,
    pg_catalog.has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_exec,
    pg_catalog.has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth_exec
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
),
mismatched AS (
  SELECT name
  FROM fns
  GROUP BY name
  HAVING count(*) > 1
    AND (
      bool_or(anon_exec) <> bool_and(anon_exec)
      OR bool_or(auth_exec) <> bool_and(auth_exec)
    )
)
SELECT f.name, f.args, f.anon_exec, f.auth_exec
FROM fns f
JOIN mismatched m ON m.name = f.name
ORDER BY f.name, f.args;
`);

for (const line of overloadRows) {
  const [name, args, anonExec, authExec] = line.split("|");
  problems.push(
    `overload grant mismatch: ${name}(${args}) has anon=${anonExec === "t"} authenticated=${authExec === "t"}`,
  );
}

// 2. Check every RPC called from anonymous browser surfaces (when sources exist).
const files = [];
for (const entry of targetPaths) {
  collectSourceFiles(entry, files);
}

const publicRpcNames = extractPublicRpcNames(files);
if (publicRpcNames.length > 0) {
  const quoted = publicRpcNames.map((name) => `'${name}'`).join(",");
  const rows = runPsql(`
SELECT
  p.proname AS name,
  pg_get_function_identity_arguments(p.oid) AS args,
  pg_catalog.has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_exec,
  pg_catalog.has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth_exec
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = ANY(ARRAY[${quoted}])
ORDER BY 1, 2;
`);

  const byName = new Map();
  for (const line of rows) {
    const [name, args, anonExec, authExec] = line.split("|");
    const list = byName.get(name) ?? [];
    list.push({ args, anon: anonExec === "t", auth: authExec === "t" });
    byName.set(name, list);
  }

  for (const name of publicRpcNames) {
    const overloads = byName.get(name);
    if (!overloads || overloads.length === 0) {
      problems.push(`missing function: ${name} (called by public browser surface)`);
      continue;
    }
    for (const entry of overloads) {
      if (!entry.anon && !NON_ANON_FALLBACK_RPCS.has(name)) {
        problems.push(`${name}(${entry.args}) is missing EXECUTE for anon`);
      }
      if (!entry.auth) {
        problems.push(
          `${name}(${entry.args}) is missing EXECUTE for authenticated`,
        );
      }
    }
  }
}

if (problems.length === 0) {
  console.log(
    `OK: 0 overload grant mismatches; ${publicRpcNames.length} public browser RPCs keep anon/authenticated EXECUTE grants`,
  );
  process.exit(0);
}

console.error("::error::RPC EXECUTE grant drift detected:");
for (const problem of problems) {
  console.error(`  - ${problem}`);
}
process.exit(1);
