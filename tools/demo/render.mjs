// Renders the demo video from scenes.json: brag.mp4 (1080p), brag-720.mp4, brag.jpg (poster) and brag.vtt (captions).
// Usage: node tools/demo/render.mjs --deps <dir> [--out <dir>] [--core]
// <dir> holds node_modules with playwright and ffmpeg-static (npm i playwright ffmpeg-static; npx playwright install chromium).
// They stay outside the repo: the site has no package.json and ships no build step.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { writeFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load, vtt } from './scenes.mjs';

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const deps = arg('--deps');
if (!deps) { console.error('usage: node tools/demo/render.mjs --deps <dir> [--out <dir>] [--core]'); process.exit(1); }
const out = resolve(arg('--out') ?? fileURLToPath(new URL('../..', import.meta.url)));
const demo = load({ core: process.argv.includes('--core') });
const need = createRequire(join(resolve(deps), 'package.json'));
const { chromium } = need('playwright');
const ffmpeg = need('ffmpeg-static');
const FPS = 30;

function run(args, input) {
  return new Promise((ok, fail) => {
    const p = spawn(ffmpeg, ['-y', '-loglevel', 'error', ...args], { stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
    p.on('error', fail).on('close', (c) => (c ? fail(new Error(`ffmpeg exit ${c}`)) : ok()));
    if (input) input(p.stdin);
  });
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.addInitScript((d) => { window.DEMO = d; }, demo);
  await page.goto(new URL('player.html', import.meta.url).href);
  await page.evaluate(() => document.fonts.ready);
  const duration = await page.evaluate(() => window.duration);
  const frames = Math.round(duration * FPS);
  const mp4 = join(out, 'brag.mp4');
  const enc = ['-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an'];
  await run(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', ...enc, '-crf', '24', mp4], async (stdin) => {
    for (let f = 0; f < frames; f++) {
      await page.evaluate((t) => window.seek(t), f / FPS);
      if (!stdin.write(await page.screenshot({ type: 'png' }))) await new Promise((r) => stdin.once('drain', r));
    }
    stdin.end();
  });
  await run(['-i', mp4, '-vf', 'scale=1280:720:flags=lanczos', ...enc, '-crf', '27', join(out, 'brag-720.mp4')]);
  // poster: the merge gate scene, fully drawn (the last scene, half a second before the end)
  await page.evaluate((t) => window.seek(t), duration - 0.5);
  writeFileSync(join(out, 'brag.jpg'), await page.screenshot({ type: 'jpeg', quality: 82 }));
  writeFileSync(join(out, 'brag.vtt'), vtt(demo.scenes));
  for (const f of ['brag.mp4', 'brag-720.mp4', 'brag.jpg', 'brag.vtt'])
    console.log(`${f}  ${Math.round(statSync(join(out, f)).size / 1024)} KB`);
  console.log(`${demo.scenes.length} scenes, ${duration} s`);
} finally {
  await browser.close();
}
