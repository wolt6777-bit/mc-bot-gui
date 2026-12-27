const mineflayer = require('mineflayer')

// Trzyma wszystkie aktywne boty: Map<id, { bot, config, log(line) }>
class BotManager {
  constructor(onEvent) {
    // onEvent(id, type, payload) -> wysyłane do GUI (main.js podłącza to do webContents.send)
    this.onEvent = onEvent
    this.bots = new Map()
    this.nextId = 1
  }

  // config: { nick, host, port, version, authMode: 'register'|'login'|'none', password }
  createBot(config) {
    const id = this.nextId++
    const bot = mineflayer.createBot({
      host: config.host,
      port: config.port || 25565,
      username: config.nick,
      version: config.version,
      auth: 'offline'
    })

    const log = (line) => this.onEvent(id, 'log', line)

    bot.once('spawn', () => {
      log(`[${config.nick}] Dołączono do serwera.`)
      if (config.authMode === 'register' && config.password) {
        bot.chat(`/register ${config.password} ${config.password}`)
        log(`[${config.nick}] Wysłano /register`)
      } else if (config.authMode === 'login' && config.password) {
        bot.chat(`/login ${config.password}`)
        log(`[${config.nick}] Wysłano /login`)
      }
      this.onEvent(id, 'status', 'online')
    })

    bot.on('message', (jsonMsg) => {
      log(jsonMsg.toString())
    })

    bot.on('kicked', (reason) => {
      log(`[${config.nick}] Wyrzucono: ${reason}`)
      this.onEvent(id, 'status', 'offline')
    })

    bot.on('end', () => {
      log(`[${config.nick}] Rozłączono.`)
      this.onEvent(id, 'status', 'offline')
      this.bots.delete(id)
    })

    bot.on('error', (err) => {
      log(`[${config.nick}] Błąd: ${err.message}`)
    })

    this.bots.set(id, { bot, config })
    this.onEvent(id, 'created', config)
    return id
  }

  // Tworzy kilka botów naraz (1 / 3 / 5), numerując nicki: nick, nick2, nick3...
  createMultiple(baseConfig, count) {
    const ids = []
    for (let i = 0; i < count; i++) {
      const nick = i === 0 ? baseConfig.nick : `${baseConfig.nick}${i + 1}`
      ids.push(this.createBot({ ...baseConfig, nick }))
    }
    return ids
  }

  sendCommand(id, text) {
    const entry = this.bots.get(id)
    if (!entry) return
    entry.bot.chat(text)
  }

  // direction: 'forward' | 'back' | 'left' | 'right' | 'jump'
  setMovement(id, direction, state) {
    const entry = this.bots.get(id)
    if (!entry) return
    entry.bot.setControlState(direction, state)
  }

  removeBot(id) {
    const entry = this.bots.get(id)
    if (!entry) return
    entry.bot.quit()
    this.bots.delete(id)
  }

  removeAll() {
    for (const id of this.bots.keys()) this.removeBot(id)
  }
}

module.exports = BotManager
