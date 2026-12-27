const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const BotManager = require('./botManager')

let mainWindow
let manager

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'))

  manager = new BotManager((id, type, payload) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('bot-event', { id, type, payload })
    }
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (manager) manager.removeAll()
  if (process.platform !== 'darwin') app.quit()
})

// --- IPC: akcje wywoływane z GUI ---

ipcMain.handle('add-bots', (event, { config, count }) => {
  return manager.createMultiple(config, count)
})

ipcMain.handle('send-command', (event, { id, text }) => {
  manager.sendCommand(id, text)
})

ipcMain.handle('set-movement', (event, { id, direction, state }) => {
  manager.setMovement(id, direction, state)
})

ipcMain.handle('remove-bot', (event, { id }) => {
  manager.removeBot(id)
})
