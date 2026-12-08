// GROKBOT Terminal desktop app. Paper trading only: this app never places real orders.
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// Where new versions of the terminal page are published. Empty = updates off.
const UPDATE_URL = process.env.GROKBOT_UPDATE_URL || require('./package.json').grokbotUpdateUrl || '';
const ALLOW = new Set(['api.hyperliquid.xyz', 'api.dexscreener.com', 'api.geckoterminal.com', 'api.coingecko.com', 'api.x.ai', 'api.mainnet-beta.solana.com']);
const ver = html => +((html.match(/name="grokbot-version" content="(\d+)"/) || [])[1] || 0);
const bundled = path.join(__dirname, 'app', 'index.html');
const cached = () => path.join(app.getPath('userData'), 'index.html');

function pagePath() {
  try { if (ver(fs.readFileSync(cached(), 'utf8')) > ver(fs.readFileSync(bundled, 'utf8'))) return cached(); } catch {}
  return bundled;
}

let win = null, lastCheck = null;
// auto = true: install and reload by itself. auto = false: download only, the page offers "Install and restart".
async function checkUpdate(w, auto = true) {
  const current = ver(fs.readFileSync(pagePath(), 'utf8'));
  lastCheck = Date.now();
  if (!UPDATE_URL) return {current, latest: current, downloaded: false, error: 'updates are off'};
  try {
    const r = await fetch(UPDATE_URL + (UPDATE_URL.includes('?') ? '&' : '?') + 't=' + Date.now(), { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return {current, latest: current, downloaded: false, error: 'update server answered ' + r.status};
    const html = await r.text();
    if (!html.startsWith('<!DOCTYPE html>') || !html.includes('grokbot-version')) return {current, latest: current, downloaded: false, error: 'update file looked wrong'};
    const latest = ver(html);
    if (latest > current) {
      fs.writeFileSync(cached(), html);
      if (auto && w && !w.isDestroyed()) w.loadFile(cached());
      return {current, latest, downloaded: true};
    }
    return {current, latest, downloaded: false};
  } catch (e) { return {current, latest: current, downloaded: false, error: String(e.message || e)}; }
}
ipcMain.handle('update:check', () => checkUpdate(win, false));
ipcMain.handle('update:apply', () => { if (win && !win.isDestroyed()) win.loadFile(pagePath()); return true; });
ipcMain.handle('update:info', () => ({shell: app.getVersion(), page: ver(fs.readFileSync(pagePath(), 'utf8')), lastCheck, auto: !!UPDATE_URL}));

ipcMain.handle('fetchJSON', async (_e, url, opts = {}) => {
  const u = new URL(url);
  if (u.protocol !== 'https:' || !ALLOW.has(u.host)) throw new Error('blocked host ' + u.host);
  const r = await fetch(url, { method: opts.method || 'GET', headers: { accept: 'application/json', ...(opts.headers || {}) }, body: opts.body, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(r.status + ' from ' + u.host);
  return r.json();
});

function createWindow() {
  win = new BrowserWindow({
    width: 1480, height: 960, minWidth: 420, minHeight: 600, backgroundColor: '#0b0c0f', title: 'GROKBOT Terminal', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  win.loadFile(pagePath());
  checkUpdate(win);
  setInterval(() => checkUpdate(win), 30 * 60 * 1000);
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
