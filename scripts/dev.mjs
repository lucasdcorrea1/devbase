import { spawn } from 'child_process';
import { createConnection } from 'net';

function waitForPort(port, timeout = 30_000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    function try_() {
      const s = createConnection(port, '127.0.0.1');
      s.on('connect', () => { s.destroy(); resolve(); });
      s.on('error', () => {
        if (Date.now() - start > timeout) reject(new Error(`Port ${port} not ready after ${timeout}ms`));
        else setTimeout(try_, 300);
      });
    }
    try_();
  });
}

console.log('[dev] Starting Vite...');
const vite = spawn('npx', ['vite'], {
  shell: true,
  stdio: 'inherit',
  env: { ...process.env, FORCE_COLOR: '1' },
});

vite.on('error', e => { console.error('[dev] Vite error:', e.message); process.exit(1); });

await waitForPort(5173);
console.log('[dev] Vite ready on :5173 — launching Electron...');

const electron = spawn('npx', ['electron', '.'], {
  shell: true,
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'development', FORCE_COLOR: '1' },
  cwd: new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'),
});

electron.on('error', e => console.error('[dev] Electron error:', e.message));
electron.on('close', code => {
  console.log(`[dev] Electron exited (${code}) — stopping Vite`);
  vite.kill();
  process.exit(code ?? 0);
});

function shutdown() {
  console.log('\n[dev] Shutting down...');
  electron.kill();
  vite.kill();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
