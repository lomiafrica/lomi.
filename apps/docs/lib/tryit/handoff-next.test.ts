/* @proprietary license */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DOCS_HANDOFF_FALLBACK,
  resolveDocsHandoffDestination,
  safeDocsHandoffNext,
} from './handoff-next';

test('keeps a same-origin docs path', () => {
  assert.equal(safeDocsHandoffNext('/api'), '/api');
  assert.equal(
    safeDocsHandoffNext('/api/checkout-sessions/Create'),
    '/api/checkout-sessions/Create',
  );
  assert.equal(
    safeDocsHandoffNext('/build/mcp?_gl=1*1ikqfvq*_ga*123'),
    '/build/mcp?_gl=1*1ikqfvq*_ga*123',
  );
});

test('rejects open redirects and falls back to /api', () => {
  assert.equal(safeDocsHandoffNext(null), DOCS_HANDOFF_FALLBACK);
  assert.equal(safeDocsHandoffNext('//evil.example'), DOCS_HANDOFF_FALLBACK);
  assert.equal(safeDocsHandoffNext('/\\evil.example'), DOCS_HANDOFF_FALLBACK);
  assert.equal(
    safeDocsHandoffNext('https://evil.example'),
    DOCS_HANDOFF_FALLBACK,
  );
  assert.equal(safeDocsHandoffNext('/docs/api'), '/docs/api');
});

test('builds redirect URL without percent-encoding query strings into pathname', () => {
  const dest = resolveDocsHandoffDestination(
    'https://docs.lomi.africa',
    '/build/mcp?_gl=1*1ikqfvq*_ga*123',
  );
  assert.equal(dest.pathname, '/build/mcp');
  assert.equal(dest.search, '?_gl=1*1ikqfvq*_ga*123');
  assert.equal(
    dest.toString(),
    'https://docs.lomi.africa/build/mcp?_gl=1*1ikqfvq*_ga*123',
  );
});
