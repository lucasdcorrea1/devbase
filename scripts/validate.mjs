/**
 * Validation script — launches DevBase in Electron via Playwright and screenshots each panel.
 * Usage: node scripts/validate.mjs
 * Requires: Vite must already be running on :5173 (npm run vite)
 */
import { _electron as electron } from 'playwright-core';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const ROOT   = path.resolve(fileURLToPath(import.meta.url), '../..');
const SHOTS  = path.join(ROOT, '.validate-shots');
const ELEC   = path.join(ROOT, 'node_modules/electron/dist/electron.exe');

fs.mkdirSync(SHOTS, { recursive: true });

console.log('Launching DevBase via Playwright _electron...');

const app = await electron.launch({
  executablePath: ELEC,
  args: [ROOT],
  env: { ...process.env, NODE_ENV: 'development' },
  timeout: 30_000,
});

// Wait for first window
const win = await app.firstWindow();
await win.waitForLoadState('domcontentloaded');
await win.waitForTimeout(3000); // let React render + IPC settle

async function shot(name) {
  const p = path.join(SHOTS, `${name}.png`);
  await win.screenshot({ path: p });
  console.log(`  screenshot: ${p}`);
  return p;
}

async function clickNav(text) {
  await win.evaluate(t => {
    const btns = [...document.querySelectorAll('.nav-item')];
    btns.find(b => b.textContent.includes(t))?.click();
  }, text);
  await win.waitForTimeout(1500);
}

console.log('\n── Panel: Repositórios ──');
await shot('01-repos');

console.log('\n── Panel: Local ──');
await win.evaluate(() => { document.querySelectorAll('.tab')[1]?.click(); });
await win.waitForTimeout(2000);
await shot('02-repos-local');

console.log('\n── Panel: Docker ──');
await clickNav('Docker');
await win.waitForTimeout(1500);
await shot('03-docker');

console.log('\n── Panel: Expo ──');
await clickNav('Expo');
await shot('04-expo');

console.log('\n── Panel: Configurações ──');
await clickNav('Configurações');
await shot('05-settings');

await app.close();

console.log(`\nAll screenshots saved to: ${SHOTS}`);
