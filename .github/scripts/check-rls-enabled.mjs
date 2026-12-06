#!/usr/bin/env node
/**
 * Fail when any public base/partitioned table lacks Row Level Security (RLS).
 *
 * The Supabase publishable/anon key is public by design, so RLS is the sole
 * PostgREST boundary on every table in `public`.
 *
 * Usage:
 *   SUPABASE_DB_URL=... node .github/scripts/check-rls-enabled.mjs
 *
 * Exit 1 = one or more tables in `public` have RLS disabled.
 * Exit 2 = infra / config error.
 */
import { spawnSync } from "node:child_process";

const dbUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;

if (!dbUrl) {
  console.error(
    "::error::SUPABASE_DB_URL or DATABASE_URL is required for RLS table check",
  );
  process.exit(2);
}

const sql = `
SELECT c.relname
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('r', 'p')
  AND NOT c.relrowsecurity
  AND c.relname NOT IN ('spatial_ref_sys')
ORDER BY 1;
`;

const result = spawnSync(
  "psql",
  [dbUrl, "-v", "ON_ERROR_STOP=1", "-t", "-A", "-c", sql],
  { encoding: "utf8" },
);

if (result.status !== 0) {
  console.error(result.stderr || result.stdout);
  process.exit(2);
}

const tables = (result.stdout || "")
  .split("\n")
  .map((line) => line.trim())
  .filter(Boolean);

if (tables.length === 0) {
  console.log("OK: every table in public schema has Row Level Security enabled");
  process.exit(0);
}

console.error("::error::Tables in public schema without Row Level Security:");
for (const table of tables) {
  console.error(`  - public.${table}`);
}
process.exit(1);
