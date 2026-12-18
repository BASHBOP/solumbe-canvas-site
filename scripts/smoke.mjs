// Start the built server (or use BASE_URL for one already running, such as the
// Docker image in CI) and check that every page, and every local link and asset
// those pages reference, answers 200.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const pages = ['/', '/docs/getting-started/'];
let server;
let base = process.env.BASE_URL;

if (!base) {
  const port = String(4400 + Math.floor(Math.random() * 500));
  base = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ['dist/server/entry.mjs'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: port },
    stdio: ['ignore', 'inherit', 'inherit'],
  });
}

async function waitForHealth() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(`${base}/healthz`);
      if (response.ok) return;
    } catch {
      // Not listening yet.
    }
    await sleep(250);
  }
  throw new Error(`${base}/healthz did not answer 200 within 15 seconds`);
}

const failures = [];
try {
  await waitForHealth();
  const seen = new Set(['/healthz']);
  for (const page of pages) {
    const response = await fetch(new URL(page, base));
    if (response.status !== 200) {
      failures.push(`${page} -> ${response.status}`);
      continue;
    }
    const html = await response.text();
    for (const [, ref] of html.matchAll(/(?:href|src|poster)="([^"#][^"]*)"/g)) {
      const url = new URL(ref, new URL(page, base));
      if (url.origin !== new URL(base).origin || seen.has(url.pathname)) continue;
      seen.add(url.pathname);
      const asset = await fetch(url);
      if (asset.status !== 200) failures.push(`${url.pathname} (from ${page}) -> ${asset.status}`);
    }
  }
  // Assets the landing script loads at runtime, not referenced in the HTML.
  for (const path of ['/assets/task.jpg', '/assets/walkthrough.mp4']) {
    const response = await fetch(new URL(path, base));
    if (response.status !== 200) failures.push(`${path} -> ${response.status}`);
  }
  console.log(`smoke: checked ${seen.size + 2} URLs on ${base}`);
} finally {
  server?.kill();
}

if (failures.length) {
  console.error(`smoke: ${failures.length} failure(s)\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
