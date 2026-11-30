'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('devbase', {
  // Window
  minimize: () => ipcRenderer.invoke('win:minimize'),
  maximize: () => ipcRenderer.invoke('win:maximize'),
  close: () => ipcRenderer.invoke('win:close'),

  // Settings
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (s) => ipcRenderer.invoke('settings:set', s),

  // Auto-start
  getAutoStart: () => ipcRenderer.invoke('autostart:get'),
  setAutoStart: (e) => ipcRenderer.invoke('autostart:set', e),

  // Docker
  dockerList: () => ipcRenderer.invoke('docker:list'),
  dockerAction: (action, id) => ipcRenderer.invoke('docker:action', { action, id }),

  // GitHub
  githubRepos: (username) => ipcRenderer.invoke('github:repos', username),

  // Local projects
  listProjects: (rootDir) => ipcRenderer.invoke('projects:list', rootDir),

  // Expo
  expoStart: (p) => ipcRenderer.invoke('expo:start', p),
  expoStop: () => ipcRenderer.invoke('expo:stop'),
  expoStatus: () => ipcRenderer.invoke('expo:status'),
  onExpoOutput: (cb) => {
    const handler = (_, data) => cb(data);
    ipcRenderer.on('expo:output', handler);
    return () => ipcRenderer.removeListener('expo:output', handler);
  },
  onExpoStatus: (cb) => {
    const handler = (_, status) => cb(status);
    ipcRenderer.on('expo:status', handler);
    return () => ipcRenderer.removeListener('expo:status', handler);
  },

  // Shell
  openVSCode: (dir) => ipcRenderer.invoke('shell:vscode', dir),
  openExplorer: (dir) => ipcRenderer.invoke('shell:explorer', dir),
  openTerminal: (dir) => ipcRenderer.invoke('shell:terminal', dir),
  openGitHub: (url) => ipcRenderer.invoke('shell:github', url),
  openClaude: (dir) => ipcRenderer.invoke('shell:claude', dir),
});
