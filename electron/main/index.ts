import { app, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { createWindow } from './window'
import { registerFileHandlers } from './ipc/fileHandler'
import { registerConfigHandlers } from './ipc/configHandler'

// The built directory structure
//
// ├─┬─┬ out
// │ │ └── renderer/index.html
// │ │
// │ ├─┬ out/main
// │ │ └── index.js
// │ │
// │ └── out/preload
// │     └── index.mjs
// │
process.env.DIST = join(__dirname, '../renderer')
process.env.VITE_PUBLIC = app.isPackaged
  ? join(__dirname, '../renderer')
  : join(__dirname, '../../public')

let win: BrowserWindow | null = null

// Here you can prevent the app from closing
// app.on('before-quit', () => {})

function onAppReady() {
  win = createWindow()

  // Register IPC handlers
  registerFileHandlers()
  registerConfigHandlers()

  // Test for active push notifications
  if (process.env.VITE_DEV_SERVER_URL) {
    win.webContents.openDevTools()
  }
}

// Quit when all windows are closed, the proper way
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (win === null) onAppReady()
})

app.on('ready', onAppReady)

// Disable Hardware Acceleration for more stable performance
// app.disableHardwareAcceleration()
