const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('undertow', {
  desktop: true,
  info: body => ipcRenderer.invoke('hl:info', body)
});
