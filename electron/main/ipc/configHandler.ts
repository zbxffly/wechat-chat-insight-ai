import { ipcMain, app } from 'electron'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'

const CONFIG_FILE_NAME = 'ai-config.json'

function getConfigPath() {
  const userDataPath = app.getPath('userData')
  return join(userDataPath, CONFIG_FILE_NAME)
}

export function registerConfigHandlers() {
  // Get AI config from file system
  ipcMain.handle('config:get', async () => {
    const configPath = getConfigPath()

    if (!existsSync(configPath)) {
      return null
    }

    try {
      const content = readFileSync(configPath, 'utf-8')
      return JSON.parse(content)
    } catch (error) {
      console.error('Failed to read config:', error)
      return null
    }
  })

  // Set AI config to file system
  ipcMain.handle('config:set', async (_event, config: any) => {
    const configPath = getConfigPath()
    const userDataPath = app.getPath('userData')

    // Ensure userData directory exists
    if (!existsSync(userDataPath)) {
      try {
        mkdirSync(userDataPath, { recursive: true })
      } catch (error) {
        console.error('Failed to create userData directory:', error)
        return { success: false }
      }
    }

    try {
      writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8')
      return { success: true }
    } catch (error) {
      console.error('Failed to save config:', error)
      return { success: false }
    }
  })
}
