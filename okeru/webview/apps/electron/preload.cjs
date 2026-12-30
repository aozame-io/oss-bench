// oxlint-disable-next-line import/no-commonjs, typescript/no-require-imports -- 守られた preload は CommonJS だけ
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bench', {
  launched: () => ipcRenderer.invoke('launched'),
  read: () => ipcRenderer.invoke('read'),
  write: (/** @type {Uint8Array} */ bytes) => ipcRenderer.invoke('write', bytes),
});
