// UNDERTOW Funding Desk desktop app. Paper trading only: this app never places real orders.
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');

// Hyperliquid info API calls go through the main process, so the page never depends on browser CORS rules.
ipcMain.handle('hl:info', async (_e, body) => {
  const r = await fetch('https://api.hyperliquid.xyz/info', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(15000)
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 1000, minWidth: 420, minHeight: 600, backgroundColor: '#05090a',
    title: 'UNDERTOW // Funding Desk', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}

// Keep running when minimised so the desk trades around the clock.
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
