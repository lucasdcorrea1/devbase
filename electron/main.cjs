'use strict';
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { exec, spawn, execSync } = require('child_process');
const fs = require('fs');

const isDev = !app.isPackaged;

// ─── Settings ───────────────────────────────────────────────────────────────
const settingsPath = path.join(app.getPath('userData'), 'settings.json');

function loadSettings() {
  try {
    if (fs.existsSync(settingsPath)) return JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
  } catch {}
  return {
    expoProjectPath: 'D:\\Development',
    devProjectsRoot: 'D:\\Development',
    githubUsername: 'lucasdcorrea1',
  };
}

function saveSettings(s) {
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(s, null, 2), 'utf8');
}

// ─── App & Window ────────────────────────────────────────────────────────────
let mainWindow = null;
let expoProcess = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1340,
    height: 860,
    minWidth: 960,
    minHeight: 620,
    frame: false,
    backgroundColor: '#0a0b0e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
app.on('before-quit', () => killExpo());

// ─── Window controls ─────────────────────────────────────────────────────────
ipcMain.handle('win:minimize', () => mainWindow?.minimize());
ipcMain.handle('win:maximize', () => mainWindow?.isMaximized() ? mainWindow.unmaximize() : mainWindow?.maximize());
ipcMain.handle('win:close', () => { app.quit(); });

// ─── Settings ────────────────────────────────────────────────────────────────
ipcMain.handle('settings:get', () => loadSettings());
ipcMain.handle('settings:set', (_, s) => { saveSettings(s); return true; });

// ─── Auto-start (Windows registry) ───────────────────────────────────────────
ipcMain.handle('autostart:get', () => {
  try {
    execSync('reg query "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run" /v "DevBase"', { stdio: 'pipe' });
    return true;
  } catch { return false; }
});

ipcMain.handle('autostart:set', (_, enabled) => {
  try {
    if (enabled) {
      const exe = app.isPackaged ? `"${process.execPath}"` : `"${process.execPath}" "${path.resolve(__dirname, '..')}"`;
      execSync(`reg add "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run" /v "DevBase" /t REG_SZ /d ${exe} /f`, { stdio: 'pipe' });
    } else {
      execSync('reg delete "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run" /v "DevBase" /f', { stdio: 'pipe' });
    }
  } catch {}
  try {
    execSync('reg query "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run" /v "DevBase"', { stdio: 'pipe' });
    return true;
  } catch { return false; }
});

// ─── Docker ──────────────────────────────────────────────────────────────────
function run(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, { encoding: 'utf8' }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr || err.message));
      else resolve(stdout.trim());
    });
  });
}

ipcMain.handle('docker:list', async () => {
  try {
    const out = await run('docker ps -a --format "{{json .}}"');
    return out.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch (e) { return { error: e.message }; }
});

ipcMain.handle('docker:action', async (_, { action, id }) => {
  try { await run(`docker ${action} ${id}`); return { ok: true }; }
  catch (e) { return { error: e.message }; }
});

// ─── GitHub ───────────────────────────────────────────────────────────────────
ipcMain.handle('github:repos', async (_, username) => {
  try {
    const out = await run(`gh repo list ${username || ''} --limit 60 --json name,description,updatedAt,primaryLanguage,isPrivate,stargazerCount,forkCount,url`);
    return JSON.parse(out);
  } catch (e) { return { error: e.message }; }
});

// ─── Local projects ───────────────────────────────────────────────────────────
ipcMain.handle('projects:list', (_, rootDir) => {
  try {
    const skip = new Set(['node_modules', 'dist', 'build', '.git', '__pycache__', 'vendor', 'target', 'bin', 'obj', 'TOOLS']);
    const items = fs.readdirSync(rootDir, { withFileTypes: true });
    return items
      .filter(d => d.isDirectory() && !d.name.startsWith('.') && !skip.has(d.name))
      .map(d => {
        const full = path.join(rootDir, d.name);
        let gitRemote = null;
        let lastCommit = null;
        try { gitRemote = execSync(`git -C "${full}" remote get-url origin`, { encoding: 'utf8', stdio: 'pipe' }).trim(); } catch {}
        try { lastCommit = execSync(`git -C "${full}" log -1 --format="%ar · %s"`, { encoding: 'utf8', stdio: 'pipe', timeout: 3000 }).trim(); } catch {}
        return { name: d.name, path: full, gitRemote, lastCommit };
      });
  } catch (e) { return { error: e.message }; }
});

// ─── Expo ─────────────────────────────────────────────────────────────────────
function killExpo() {
  if (!expoProcess) return;
  try {
    if (process.platform === 'win32') exec(`taskkill /pid ${expoProcess.pid} /T /F`, () => {});
    else expoProcess.kill('SIGTERM');
  } catch {}
  expoProcess = null;
}

ipcMain.handle('expo:start', async (_, projectPath) => {
  if (expoProcess) return { error: 'Already running' };
  try {
    expoProcess = spawn('npx', ['expo', 'start', '--tunnel'], {
      cwd: projectPath,
      shell: true,
      env: { ...process.env, CI: undefined },
    });
    expoProcess.stdout.on('data', d => mainWindow?.webContents.send('expo:output', d.toString()));
    expoProcess.stderr.on('data', d => mainWindow?.webContents.send('expo:output', d.toString()));
    expoProcess.on('exit', code => {
      mainWindow?.webContents.send('expo:output', `\n[Expo stopped — exit code ${code}]\n`);
      mainWindow?.webContents.send('expo:status', 'stopped');
      expoProcess = null;
    });
    mainWindow?.webContents.send('expo:status', 'running');
    return { ok: true };
  } catch (e) { return { error: e.message }; }
});

ipcMain.handle('expo:stop', () => { killExpo(); return { ok: true }; });
ipcMain.handle('expo:status', () => ({ running: !!expoProcess }));

// ─── Shell ────────────────────────────────────────────────────────────────────
ipcMain.handle('shell:vscode', (_, dir) => { spawn('code', [dir], { shell: true, detached: true, stdio: 'ignore' }).unref(); return true; });
ipcMain.handle('shell:explorer', (_, dir) => { shell.openPath(dir); return true; });
ipcMain.handle('shell:terminal', (_, dir) => {
  const wt = spawn('wt.exe', ['-d', dir], { detached: true, stdio: 'ignore' });
  wt.unref();
  return true;
});
ipcMain.handle('shell:github', (_, url) => { shell.openExternal(url); return true; });
ipcMain.handle('shell:claude', (_, dir) => {
  spawn('claude', [], { cwd: dir, shell: true, detached: true, stdio: 'ignore' }).unref();
  return true;
});
