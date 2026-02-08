import { ipcMain, dialog, BrowserWindow } from 'electron'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

export interface FileResult {
  filePath: string
  fileName: string
  content: string
}

export function registerFileHandlers() {
  // Open file dialog
  ipcMain.handle('dialog:openFile', async () => {
    console.log('[IPC] dialog:openFile 被调用')

    const win = BrowserWindow.getFocusedWindow()
    if (!win) {
      console.error('[IPC] 没有聚焦的窗口')
      return null
    }

    const result = await dialog.showOpenDialog(win, {
      title: '选择聊天记录文件',
      filters: [
        { name: '聊天记录文件', extensions: ['json', 'jsonl', 'txt', 'log'] },
        { name: '所有文件', extensions: ['*'] }
      ],
      properties: ['openFile']
    })

    if (result.canceled || result.filePaths.length === 0) {
      console.log('[IPC] 用户取消选择')
      return null
    }

    const filePath = result.filePaths[0]
    console.log('[IPC] 选择的文件:', filePath)

    try {
      const content = readFileSync(filePath, 'utf-8')
      const fileName = filePath.split(/[/\\]/).pop() || 'unknown'

      console.log('[IPC] ✓ 文件读取成功')
      console.log('[IPC]   - 文件名:', fileName)
      console.log('[IPC]   - 内容长度:', content.length)
      console.log('[IPC]   - 前100字符:', content.substring(0, 100))

      const fileResult = {
        filePath,
        fileName,
        content
      } as FileResult

      console.log('[IPC] 返回结果:', fileResult)
      return fileResult
    } catch (error) {
      console.error('[IPC] ✗ 文件读取失败:', error)
      throw new Error(`文件读取失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  })

  // Save file dialog
  ipcMain.handle('dialog:saveFile', async (_event, content: string, filename: string) => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return { success: false }

    const result = await dialog.showSaveDialog(win, {
      title: '保存文件',
      defaultPath: filename,
      filters: [
        { name: 'JSON文件', extensions: ['json'] },
        { name: '文本文件', extensions: ['txt'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    })

    if (result.canceled || !result.filePath) {
      return { success: false }
    }

    try {
      writeFileSync(result.filePath, content, 'utf-8')
      return { success: true }
    } catch (error) {
      console.error('Failed to save file:', error)
      return { success: false }
    }
  })
}
