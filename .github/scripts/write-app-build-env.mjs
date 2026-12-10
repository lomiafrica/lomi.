#!/usr/bin/env node
/**
 * Materialize a local .env for vinext/vite builds in CI.
 * Reads already-exported process.env keys (GitHub Actions vars/secrets)
 * and writes only non-empty values. Never prints values.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";

const app = process.env.APP || "";
const dir = process.env.APP_DIR || process.cwd();

const KEYS_BY_APP = {
  website: [
    "NEXT_PUBLIC_SANITY_PROJECT_ID",
    "NEXT_PUBLIC_SANITY_DATASET",
    "NEXT_PUBLIC_SANITY_API_VERSION",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
    "NEXT_PUBLIC_OPENPANEL_CLIENT_ID",
    "NEXT_PUBLIC_OPENPANEL_API_URL",
    "NEXT_PUBLIC_CF_BEACON_TOKEN",
    "NEXT_PUBLIC_ORAMA_PROJECT_ID",
    "NEXT_PUBLIC_ORAMA_API_KEY",
    "NEXT_PUBLIC_MIXPANEL_TOKEN",
  ],
  checkout: [
    "NEXT_PUBLIC_API_URL",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY_TEST",
    "NEXT_PUBLIC_STRIPE_US_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_STRIPE_US_PUBLISHABLE_KEY_TEST",
    "NEXT_PUBLIC_SPI_OPERATIONAL",
    "NEXT_PUBLIC_TELEMETRY_SAMPLE_RATE",
  ],
  customers: [
    "NEXT_PUBLIC_API_URL",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  ],
  storefront: [
    "NEXT_PUBLIC_API_URL",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY_TEST",
    "NEXT_PUBLIC_STRIPE_US_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_STRIPE_US_PUBLISHABLE_KEY_TEST",
  ],
  docs: [
    "NEXT_PUBLIC_SITE_URL",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
    "NEXT_PUBLIC_ORAMA_PROJECT_ID",
    "NEXT_PUBLIC_ORAMA_API_KEY",
    "NEXT_PUBLIC_MIXPANEL_TOKEN",
    "NEXT_PUBLIC_GOOGLE_CLIENT_ID",
  ],
  dashboard: [
    "VITE_API_URL",
    "VITE_SITE_URL",
    "VITE_SUPABASE_URL",
    "VITE_SUPABASE_PUBLISHABLE_KEY",
    "VITE_ORAMA_PROJECT_ID",
    "VITE_ORAMA_API_KEY",
    "VITE_SHOPIFY_APP_URL",
    "VITE_PASSKEY_AUTH_ENABLED",
    "VITE_LOMI_MERCHANT_OAUTH_ENABLED",
    "VITE_TELEMETRY_ENABLED",
    "VITE_TELEMETRY_LEVEL",
    "VITE_TELEMETRY_SAMPLE_RATE",
    "VITE_OPENPANEL_CLIENT_ID",
    "VITE_OPENPANEL_API_URL",
  ],
  admin: [
    "VITE_SITE_URL",
    "VITE_SUPABASE_URL",
    "VITE_SUPABASE_PUBLISHABLE_KEY",
    "VITE_ADMIN_EMAIL",
  ],
};

const keys = KEYS_BY_APP[app];
if (!keys) {
  console.log(`write-app-build-env: no key map for app=${app}; skipping`);
  process.exit(0);
}

const lines = [];
let wrote = 0;
for (const key of keys) {
  const value = process.env[key];
  if (value == null || String(value).trim() === "") continue;
  // Escape newlines; keep as KEY=value
  const escaped = String(value).replace(/\r?\n/g, "\\n");
  lines.push(`${key}=${escaped}`);
  wrote += 1;
}

const outPath = path.join(dir, ".env");
writeFileSync(outPath, `${lines.join("\n")}${lines.length ? "\n" : ""}`, {
  encoding: "utf8",
  mode: 0o600,
});
console.log(
  `write-app-build-env: wrote ${wrote}/${keys.length} keys for ${app} → .env`,
);
