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

async function checkUpdate(win) {
  if (!UPDATE_URL) return;
  try {
    const r = await fetch(UPDATE_URL + (UPDATE_URL.includes('?') ? '&' : '?') + 't=' + Date.now(), { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return;
    const html = await r.text();
    if (!html.startsWith('<!DOCTYPE html>') || !html.includes('grokbot-version')) return;
    if (ver(html) > ver(fs.readFileSync(pagePath(), 'utf8'))) {
      fs.writeFileSync(cached(), html);
      if (win && !win.isDestroyed()) win.loadFile(cached());
    }
  } catch {}
}

ipcMain.handle('fetchJSON', async (_e, url, opts = {}) => {
  const u = new URL(url);
  if (u.protocol !== 'https:' || !ALLOW.has(u.host)) throw new Error('blocked host ' + u.host);
  const r = await fetch(url, { method: opts.method || 'GET', headers: { accept: 'application/json', ...(opts.headers || {}) }, body: opts.body, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(r.status + ' from ' + u.host);
  return r.json();
});

function createWindow() {
  const win = new BrowserWindow({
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
