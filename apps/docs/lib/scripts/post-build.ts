/* @proprietary license */

// @next/env is a webpack CJS bundle whose named exports Node's ESM loader
// cannot statically detect, so a named import throws "does not provide an
// export named 'loadEnvConfig'". The default import is the module.exports
// object, which carries the runtime getters.
import nextEnv from '@next/env';
import { updateSearchIndexes } from './update-orama-index';

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

async function main() {
  try {
    await updateSearchIndexes();
  } catch (error) {
    console.warn(
      'Search index sync failed, but build continues:',
      error instanceof Error ? error.message : String(error),
    );
    // Don't throw - allow build to succeed even if search sync fails
  }
}

void main();
