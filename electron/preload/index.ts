import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  // File operations
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  saveFile: (content: string, filename: string) =>
    ipcRenderer.invoke('dialog:saveFile', content, filename),

  // Config operations
  getConfig: () => ipcRenderer.invoke('config:get'),
  setConfig: (config: any) => ipcRenderer.invoke('config:set', config),

  // Platform info
  platform: process.platform
}

// Use `electronAPI` to ensure that `contextBridge` is exposed
// Use `contextBridge` to expose custom APIs to renderer process
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  throw new Error('contextIsolation is not enabled in the BrowserWindow')
}
