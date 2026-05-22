const { contextBridge, ipcRenderer } = require("electron");

// Expose secure API in the window global space
contextBridge.exposeInMainWorld("electronAPI", {
  selectFolder: () => ipcRenderer.invoke("select-folder"),
});
