const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('grokbot', {
  fetchJSON: (url, opts) => ipcRenderer.invoke('fetchJSON', url, opts),
  desktop: true,
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  applyUpdate: () => ipcRenderer.invoke('update:apply'),
  updateInfo: () => ipcRenderer.invoke('update:info')
});
