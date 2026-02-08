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
    console.log('[Preload] ✓ API 已成功暴露到 window.api')
    console.log('[Preload] window.api 类型:', typeof api)
    console.log('[Preload] openFile 方法:', typeof api.openFile)
  } catch (error) {
    console.error('[Preload] ✗ API 暴露失败:', error)
  }
} else {
  console.error('[Preload] ✗ contextIsolation 未启用')
  throw new Error('contextIsolation is not enabled in the BrowserWindow')
}
