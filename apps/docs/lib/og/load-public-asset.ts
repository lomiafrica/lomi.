/* @proprietary license */

import { readFile } from 'node:fs/promises';
import path from 'node:path';

type AssetFetcher = {
  fetch: (request: Request) => Promise<Response>;
};

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

function isAssetFetcher(value: unknown): value is AssetFetcher {
  return (
    isObject(value) && 'fetch' in value && typeof value.fetch === 'function'
  );
}

/**
 * Read a file from `public/` on any runtime: the Worker's static assets
 * binding, the Node filesystem locally, or HTTP as a last resort.
 */
export async function loadPublicAsset(
  assetPath: string,
  origin: string,
): Promise<Uint8Array> {
  try {
    const cfModule = 'cloudflare:workers';
    const workerModule = await import(/* @vite-ignore */ cfModule);
    const env =
      isObject(workerModule) && 'env' in workerModule
        ? workerModule.env
        : undefined;
    const assets =
      isObject(env) && 'ASSETS' in env && isAssetFetcher(env.ASSETS)
        ? env.ASSETS
        : undefined;
    if (assets) {
      const response = await assets.fetch(
        new Request(new URL(assetPath, 'https://assets.invalid')),
      );
      if (response.ok) {
        return new Uint8Array(await response.arrayBuffer());
      }
    }
  } catch {
    // Not on Cloudflare — fall through to the filesystem.
  }

  try {
    return new Uint8Array(
      await readFile(path.join(process.cwd(), 'public', assetPath)),
    );
  } catch {
    // Filesystem unavailable — fall through to HTTP.
  }

  const response = await fetch(new URL(assetPath, origin));
  if (!response.ok) {
    throw new Error(
      `Public asset fetch failed: ${assetPath} (${response.status})`,
    );
  }
  return new Uint8Array(await response.arrayBuffer());
}
