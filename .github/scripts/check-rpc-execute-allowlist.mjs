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

// Overloads intentionally restricted to `service_role` (excluded from `anon`
// and `authenticated` while a sibling overload remains callable by public
// browser surfaces). Format: `${proname}(${pg_get_function_identity_arguments})`.
const SERVICE_ROLE_ONLY_OVERLOADS = new Set([
  // Intentionally restricted to service_role; public receipt flows use the
  // 2-arg (text, text) overload.
  "get_transaction_digital_deliverables(p_transaction_id uuid)",
]);

function sqlStringList(values) {
  return [...values]
    .map((value) => `'${String(value).replaceAll("'", "''")}'`)
    .join(",");
}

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

// 1. Check overload EXECUTE consistency across all public functions
//    (and assert SERVICE_ROLE_ONLY_OVERLOADS stay revoked from anon/authenticated).
const serviceRoleOnlySqlList = sqlStringList(SERVICE_ROLE_ONLY_OVERLOADS);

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
multi AS (
  SELECT name
  FROM fns
  GROUP BY name
  HAVING count(*) > 1
)
SELECT f.name, f.args, f.anon_exec, f.auth_exec
FROM fns f
LEFT JOIN multi m ON m.name = f.name
WHERE m.name IS NOT NULL
  ${serviceRoleOnlySqlList ? `OR (f.name || '(' || f.args || ')') = ANY(ARRAY[${serviceRoleOnlySqlList}])` : ""}
ORDER BY f.name, f.args;
`);

const overloadsByName = new Map();
const seenServiceRoleOnly = new Set();
for (const line of overloadRows) {
  const [name, args, anonExec, authExec] = line.split("|");
  const sig = `${name}(${args})`;
  const anon = anonExec === "t";
  const auth = authExec === "t";
  if (SERVICE_ROLE_ONLY_OVERLOADS.has(sig)) {
    seenServiceRoleOnly.add(sig);
    if (anon || auth) {
      problems.push(
        `service-role-only overload regressed grants: ${sig} has anon=${anon} authenticated=${auth}`,
      );
    }
    // Intentionally excluded from sibling overload parity comparison;
    // guarded exclusively by the service-role-only assertion above.
    continue;
  }
  const list = overloadsByName.get(name) ?? [];
  list.push({ sig, anon, auth });
  overloadsByName.set(name, list);
}

for (const sig of SERVICE_ROLE_ONLY_OVERLOADS) {
  if (!seenServiceRoleOnly.has(sig)) {
    problems.push(
      `stale or unmatched SERVICE_ROLE_ONLY_OVERLOADS entry: ${sig} (not found in public schema)`,
    );
  }
}

for (const entries of overloadsByName.values()) {
  if (entries.length < 2) continue;
  const anonValues = new Set(entries.map((entry) => entry.anon));
  const authValues = new Set(entries.map((entry) => entry.auth));
  if (anonValues.size > 1 || authValues.size > 1) {
    for (const entry of entries) {
      problems.push(
        `overload grant mismatch: ${entry.sig} has anon=${entry.anon} authenticated=${entry.auth}`,
      );
    }
  }
}

// 2. Check every RPC called from anonymous browser surfaces (when sources exist).
const files = [];
for (const entry of targetPaths) {
  collectSourceFiles(entry, files);
}

const publicRpcNames = extractPublicRpcNames(files);
if (publicRpcNames.length > 0) {
  const quoted = sqlStringList(publicRpcNames);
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
    const publicOverloads = overloads.filter(
      (entry) => !SERVICE_ROLE_ONLY_OVERLOADS.has(`${name}(${entry.args})`),
    );
    if (publicOverloads.length === 0) {
      problems.push(
        `missing public overload: ${name} (all overloads are listed in SERVICE_ROLE_ONLY_OVERLOADS)`,
      );
      continue;
    }
    for (const entry of publicOverloads) {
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
