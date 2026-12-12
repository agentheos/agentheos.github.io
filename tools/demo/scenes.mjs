// Loads the demo script with facts.json filled in, and writes its captions as WebVTT.
import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

export function fill(text, facts) {
  return text.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in facts ? String(facts[k]) : m));
}

export function load({ core = false } = {}) {
  const facts = read('../facts.json');
  const scenes = read('./scenes.json').scenes
    .filter((s) => !(core && s.addon))
    .map((s) => ({ ...s, title: fill(s.title, facts), caption: fill(s.caption, facts),
      lines: s.lines.map((l) => ({ ...l, text: fill(l.text, facts) })) }));
  return { facts, scenes };
}

const stamp = (s) => new Date(s * 1000).toISOString().slice(11, 23);

export function vtt(scenes) {
  let t = 0;
  const cues = scenes.map((s) => `${stamp(t)} --> ${stamp((t += s.duration))}\n${s.caption}`);
  return `WEBVTT\n\n${cues.join('\n\n')}\n`;
}
