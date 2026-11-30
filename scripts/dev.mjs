import { spawn } from 'child_process';
import { createConnection } from 'net';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const electronBin = resolve(ROOT, 'node_modules/electron/dist/electron.exe');

function waitForPort(port, timeout = 30_000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    function try_() {
      const s = createConnection(port, '127.0.0.1');
      s.on('connect', () => { s.destroy(); resolve(); });
      s.on('error', () => {
        if (Date.now() - start > timeout) return reject(new Error(`Port ${port} timeout`));
        setTimeout(try_, 400);
      });
    }
    try_();
  });
}

console.log('[DevBase] Iniciando Vite...');
const vite = spawn('npx', ['vite'], {
  shell: true,
  cwd: ROOT,
  stdio: 'inherit',
});
vite.on('error', e => { console.error('[DevBase] Vite erro:', e.message); process.exit(1); });

await waitForPort(5173);
console.log('[DevBase] Vite pronto em :5173 — abrindo Electron...');

// PowerShell Start-Process cria janela visível no desktop Windows (flag STARTF_USESHOWWINDOW)
const psCmd = `$env:NODE_ENV='development'; Start-Process -FilePath '${electronBin.replace(/\\/g, '\\\\')}' -ArgumentList '.' -WorkingDirectory '${ROOT.replace(/\\/g, '\\\\')}' -WindowStyle Normal`;
const electron = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', psCmd], {
  stdio: 'ignore',
});

electron.on('error', e => console.error('[DevBase] Electron erro:', e.message));

console.log(`[DevBase] Electron PID ${electron.pid} — janela abrindo...`);
console.log('[DevBase] Ctrl+C para encerrar o Vite (Electron fecha separado)');
console.log('[DevBase] ─────────────────────────────────────────────────────');

// Mantém Vite vivo; Electron roda independente
process.on('SIGINT', () => {
  console.log('\n[DevBase] Encerrando Vite...');
  vite.kill();
  process.exit(0);
});
