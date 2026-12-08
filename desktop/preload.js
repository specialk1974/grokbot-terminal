const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('grokbot', {
  fetchJSON: (url, opts) => ipcRenderer.invoke('fetchJSON', url, opts),
  desktop: true
});
