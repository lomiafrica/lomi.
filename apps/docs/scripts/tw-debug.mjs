// Quick Tailwind v4 compile of globals.css for debugging @source handling.
// Usage: node scripts/tw-debug.mjs [extra-css-path]
import postcss from 'postcss';
import tailwindcssPostcss from '@tailwindcss/postcss';
import { readFileSync, writeFileSync } from 'node:fs';

const input = process.argv[2] || 'app/globals.css';
const css = readFileSync(input, 'utf8');
const result = await postcss([tailwindcssPostcss()]).process(css, {
  from: input,
  to: '/tmp/tw-debug-out.css',
});
writeFileSync('/tmp/tw-debug-out.css', result.css);
const out = result.css;
const count = (re) => (out.match(re) || []).length;
console.log('bytes:', out.length);
console.log('layout: rules:', count(/layout\\:/g));
console.log('sidebar 268px:', count(/fd-sidebar-width\\:268px/g));
console.log('inset-s-0:', count(/inset-s-0/g));
console.log('border-e{:', count(/\.border-e\{/g));
console.log('@font-face:', count(/@font-face/g));
console.log(
  'warnings:',
  result.messages
    .filter((m) => m.type === 'warning')
    .map((m) => m.text)
    .slice(0, 10),
);
