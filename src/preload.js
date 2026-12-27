const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  addBots: (config, count) => ipcRenderer.invoke('add-bots', { config, count }),
  sendCommand: (id, text) => ipcRenderer.invoke('send-command', { id, text }),
  setMovement: (id, direction, state) => ipcRenderer.invoke('set-movement', { id, direction, state }),
  removeBot: (id) => ipcRenderer.invoke('remove-bot', { id }),
  onBotEvent: (callback) => ipcRenderer.on('bot-event', (event, data) => callback(data))
})
