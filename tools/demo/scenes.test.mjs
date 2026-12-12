// Checks the demo video's script: no internal names, every placeholder from facts.json, a 20-40 s cut.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, vtt } from './scenes.mjs';

const full = load();
const core = load({ core: true });
const text = s => [s.title, s.caption, ...s.lines.map(l => l.text)].join('\n');

test('every scene has a title, a caption, lines and a duration', () => {
  for (const s of full.scenes) {
    assert.ok(s.title && s.caption && s.lines.length, s.id);
    assert.ok(s.duration > 0, s.id);
  }
});

test('no internal names or todo ids', () => {
  for (const s of full.scenes) {
    const t = text(s);
    assert.doesNotMatch(t, /desk/i, s.id);
    assert.doesNotMatch(t, /\bT-\d{2,}\b/, s.id);
    assert.doesNotMatch(t, /agentheos-dev|checkbox|agtcheck/i, s.id);
  }
});

test('every placeholder resolves from facts.json', () => {
  for (const s of full.scenes) assert.doesNotMatch(text(s), /\{\{/, s.id);
});

test('every line fits the 1680 px window at 30 px mono', () => {
  // 90 glyphs fit; command lines also carry the 2-glyph "$ " prompt.
  for (const s of full.scenes) for (const l of s.lines) assert.ok(l.text.length + (/cmd|sh/.test(l.kind) ? 2 : 0) <= 90, l.text);
});

test('commands start with the CLI name', () => {
  for (const s of full.scenes)
    for (const l of s.lines.filter(l => l.kind === 'cmd'))
      assert.ok(l.text.startsWith(full.facts.cli + ' '), l.text);
});

test('the cut runs 20-40 s, with or without add-on scenes', () => {
  for (const { scenes } of [full, core]) {
    const total = scenes.reduce((n, s) => n + s.duration, 0);
    assert.ok(total >= 20 && total <= 40, String(total));
  }
  assert.ok(core.scenes.length < full.scenes.length);
  assert.ok(core.scenes.every(s => !s.addon));
});

test('captions file has one cue per scene', () => {
  const out = vtt(full.scenes);
  assert.match(out, /^WEBVTT\n/);
  assert.equal(out.match(/ --> /g).length, full.scenes.length);
  assert.match(out, /00:00:00\.000 --> /);
});
