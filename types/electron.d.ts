/**
 * Electron API type definitions
 * This file extends the Window interface with Electron-specific APIs
 */

export interface FileResult {
  filePath: string
  fileName: string
  content: string
}

export interface ElectronAPI {
  platform: string
}

export interface WindowAPI {
  openFile: () => Promise<FileResult | null>
  saveFile: (content: string, filename: string) => Promise<{ success: boolean }>
  getConfig: () => Promise<any>
  setConfig: (config: any) => Promise<{ success: boolean }>
}

declare global {
  interface Window {
    electron?: ElectronAPI
    api?: WindowAPI
  }
}
