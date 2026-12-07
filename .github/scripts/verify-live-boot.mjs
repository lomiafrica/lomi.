#!/usr/bin/env node
/**
 * Post-deploy browser boot check for Cloudflare Workers apps.
 * Opens the live production route in headless Chromium and fails if:
 *  - the HTTP status is >= 500 (or unexpected 404),
 *  - any uncaught runtime `pageerror` fires on boot,
 *  - the page renders blank or a fatal Next/React error shell.
 *
 * When this exits non-zero, `.github/workflows/app-deploy-cloudflare.yml`
 * immediately rolls the Worker back to the previous working version.
 *
 * Env: APP (dashboard | admin | checkout | storefront | customers | website | docs)
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const TARGETS = {
  website: ["https://lomi.africa/"],
  dashboard: ["https://dashboard.lomi.africa/"],
  admin: ["https://admin.lomi.africa/"],
  // Checkout root 308-redirects to lomi.africa; /og-preview boots the app shell.
  checkout: ["https://pay.lomi.africa/og-preview"],
  storefront: ["https://store.lomi.africa/"],
  customers: ["https://customers.lomi.africa/"],
  docs: ["https://docs.lomi.africa/"],
};

const FATAL_BODY_MARKERS = [
  "Application error: a client-side exception has occurred",
  "Something went wrong while loading this page",
];

const ATTEMPTS = 3;
const RETRY_DELAY_MS = 8_000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function loadPlaywright() {
  for (const pkg of ["playwright", "playwright-core"]) {
    try {
      return require(pkg);
    } catch {
      // try next package name
    }
  }
  const mod = await import("playwright");
  return mod;
}

async function probeUrl(browser, url) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36 lomi-deploy-smoke/1.0",
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error?.stack || error?.message || String(error));
  });

  try {
    const response = await page.goto(url, {
      waitUntil: "networkidle",
      timeout: 30_000,
    });
    const status = response ? response.status() : 0;
    if (status === 0 || status >= 500 || status === 404) {
      return `${url} returned HTTP ${status}`;
    }

    // Give post-hydration effects (including realtime subscriptions) time to run.
    await page.waitForTimeout(2_000);

    if (pageErrors.length > 0) {
      return `${url} threw uncaught pageerror:\n${pageErrors.join("\n---\n")}`;
    }

    const bodyText = await page.evaluate(
      () => document.body?.innerText?.trim() || "",
    );
    if (bodyText.length === 0) {
      return `${url} rendered an empty body after hydration`;
    }
    for (const marker of FATAL_BODY_MARKERS) {
      if (bodyText.includes(marker)) {
        return `${url} rendered fatal error marker "${marker}"`;
      }
    }
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return `${url} failed to boot (${message})`;
  } finally {
    await context.close();
  }
}

async function main() {
  const app = process.env.APP || "";
  const urls = TARGETS[app];
  if (!urls) {
    console.error(`No live boot targets configured for APP="${app}"`);
    process.exit(2);
  }

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });

  try {
    const failures = [];
    for (const url of urls) {
      let lastError = null;
      for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
        lastError = await probeUrl(browser, url);
        if (!lastError) {
          console.log(`OK: ${url} booted cleanly (attempt ${attempt})`);
          break;
        }
        console.warn(`Attempt ${attempt}/${ATTEMPTS} failed: ${lastError}`);
        if (attempt < ATTEMPTS) await sleep(RETRY_DELAY_MS);
      }
      if (lastError) failures.push(lastError);
    }

    if (failures.length > 0) {
      console.error("Live boot verification failed:\n" + failures.join("\n"));
      process.exit(1);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
