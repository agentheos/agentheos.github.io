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
  assert.deepEqual(a['resource-summary:font:size'], ['error', { maxNumericValue: 400000 }]);
  assert.deepEqual(a['resource-summary:image:size'], ['error', { maxNumericValue: 70000 }]);
  assert.deepEqual(a['resource-summary:document:size'], ['error', { maxNumericValue: 25000 }]);
  // no total and no media limit: the hero video downloads whole on a runner, by range locally
  assert.deepEqual(Object.keys(a).sort(), [
    'categories:accessibility', 'categories:performance',
    'resource-summary:document:size', 'resource-summary:font:size', 'resource-summary:image:size',
  ]);
  assert.deepEqual(Object.keys(rc.assert), ['assertions']);
});

test('reports stay on the machine', () => {
  assert.ok(rc.upload === undefined || rc.upload.target === 'filesystem');
});

test('ci runs lhci autorun pinned', () => {
  assert.match(ci, /^\s*- run: npx --yes @lhci\/cli@0\.18\.0 autorun$/m);
});
