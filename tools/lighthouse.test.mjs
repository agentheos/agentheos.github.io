import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rc = JSON.parse(readFileSync(new URL('../lighthouserc.json', import.meta.url), 'utf8')).ci;
const ci = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('both pages are listed', () => {
  assert.equal(rc.collect.url.length, 2);
  const urls = rc.collect.url.join(' ');
  assert.match(urls, /index\.html/);
  assert.match(urls, /404\.html/);
});

test('limits match the audit', () => {
  const a = rc.assert.assertions;
  assert.deepEqual(a['categories:accessibility'], ['error', { minScore: 1 }]);
  assert.deepEqual(a['categories:performance'], ['error', { minScore: 0.9 }]);
  assert.deepEqual(a['resource-summary:total:size'], ['error', { maxNumericValue: 500000 }]);
  assert.equal(Object.keys(a).length, 3);
});

test('reports stay on the machine', () => {
  assert.ok([undefined, 'filesystem'].includes(rc.upload?.target));
});

test('ci runs lhci autorun pinned', () => {
  assert.match(ci, /npx --yes @lhci\/cli@0\.18\.0 autorun/);
});
