#!/usr/bin/env node
// Compare the numbers and names agentheos.dev quotes with what the source ships.
//
//   node tools/check-facts.mjs <source checkout> [<org profile README>]
//
// Reads the source checkout (skills/, agents/, the stack-lens review files,
// package.json), compares it with tools/facts.json, then checks that
// index.html (and the org profile README, when given) say the same thing.
// Prints one line per difference and exits 1 if there is any. No dependencies.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const [src, profile] = process.argv.slice(2);
if (!src || !existsSync(join(src, 'package.json'))) {
  console.error('usage: node tools/check-facts.mjs <source checkout> [<org profile README>]');
  process.exit(2);
}

const facts = JSON.parse(readFileSync(join(site, 'tools/facts.json'), 'utf8'));
const pkg = JSON.parse(readFileSync(join(src, 'package.json'), 'utf8'));
const dirs = (p) => (existsSync(p) ? readdirSync(p, { withFileTypes: true }) : []);
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');

const actual = {
  skills: dirs(join(src, 'skills')).filter((d) => d.isDirectory() && existsSync(join(src, 'skills', d.name, 'SKILL.md'))).length,
  agents: dirs(join(src, 'agents')).filter((d) => d.isFile() && d.name.endsWith('.md')).length,
  lenses: dirs(join(src, 'skills/stack-lens/lenses')).filter((d) => d.name.endsWith('.review.md')).length,
  node: String(pkg.engines?.node ?? '').replace(/^[>=^~ ]+/, ''),
  package: pkg.name,
  cli: Object.keys(pkg.bin ?? {})[0],
};
const docs = ['docs/settings.md', 'docs/package.md', 'README.md'].map((f) => read(join(src, f))).join('\n');

const gaps = [];
for (const [key, value] of Object.entries(actual)) {
  if (String(facts[key]) !== String(value)) gaps.push(`facts.json ${key}: ${facts[key]}, source: ${value}`);
}
if (!docs.includes(facts.filterEnv)) gaps.push(`facts.json filterEnv ${facts.filterEnv} is not in the source docs`);

const page = read(join(site, 'index.html'));
const want = [
  [`<b>${facts.skills}</b>`, 'skills stat'],
  [`<b>${facts.agents}</b>`, 'agents stat'],
  [`<b>${facts.lenses}</b>`, 'review lenses stat'],
  [`${facts.agents} agents, each with one job`, 'agents list heading'],
  [`Node ${facts.node}`, 'Node version'],
  [`${facts.filterEnv}=0`, 'token filter switch'],
  [`npm install -g ${facts.package}`, 'quick start package'],
  [`−${facts.passingRunSaving}`, 'token filter saving'],
];
for (const [text, what] of want) if (!page.includes(text)) gaps.push(`index.html: ${what} should read "${text}"`);
for (const m of page.matchAll(/Node (\d+(?:\.\d+)?)/g)) if (m[1] !== facts.node) gaps.push(`index.html: says Node ${m[1]}, source needs ${facts.node}`);
const agentTags = (page.match(/<span class="tag a">(?!agtos|token)/g) ?? []).length;
if (agentTags !== facts.agents) gaps.push(`index.html: lists ${agentTags} agents, source has ${facts.agents}`);
for (const m of page.matchAll(/<span class="tag">([a-z-]+)<\/span>/g)) {
  const name = m[1];
  const isSkill = existsSync(join(src, 'skills', name));
  const isRole = ['reviewer', 'validator', 'testing', 'ui', 'security', 'typescript', 'structure'].includes(name);
  if (!isSkill && !isRole) gaps.push(`index.html: skill tag "${name}" is not in the source's skills/`);
}

if (profile) {
  const text = read(profile);
  if (!text.includes(`${facts.skills} skills and ${facts.agents} agents`)) gaps.push(`profile: should say "${facts.skills} skills and ${facts.agents} agents"`);
  for (const m of text.matchAll(/Node (\d+(?:\.\d+)?)/g)) if (m[1] !== facts.node) gaps.push(`profile: says Node ${m[1]}, source needs ${facts.node}`);
}

if (gaps.length) {
  console.log(gaps.join('\n'));
  console.log(`\n${gaps.length} difference(s). Fix facts.json and the pages, then run python3 tools/social-card.py if a card number changed.`);
  process.exit(1);
}
console.log(`in step: ${actual.skills} skills, ${actual.agents} agents, ${actual.lenses} lenses, Node ${actual.node}, ${actual.package} / ${actual.cli}`);
