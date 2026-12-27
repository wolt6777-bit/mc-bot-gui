const bots = {} // id -> { id, nick, status, logs: [] }
let selectedId = null

const botListEl = document.getElementById('bot-list')
const noBotSelectedEl = document.getElementById('no-bot-selected')
const botPanelEl = document.getElementById('bot-panel')
const panelTitleEl = document.getElementById('panel-title')
const consoleLogEl = document.getElementById('console-log')

function renderBotList() {
  botListEl.innerHTML = ''
  Object.values(bots).forEach((b) => {
    const li = document.createElement('li')
    li.className = b.id === selectedId ? 'selected' : ''
    li.innerHTML = `<span>${b.nick}</span><span class="status-dot ${b.status}"></span>`
    li.addEventListener('click', () => selectBot(b.id))
    botListEl.appendChild(li)
  })
}

function selectBot(id) {
  selectedId = id
  const b = bots[id]
  if (!b) return
  noBotSelectedEl.classList.add('hidden')
  botPanelEl.classList.remove('hidden')
  panelTitleEl.textContent = `${b.nick} (#${id})`
  consoleLogEl.textContent = b.logs.join('\n')
  consoleLogEl.scrollTop = consoleLogEl.scrollHeight
  renderBotList()
}

window.api.onBotEvent(({ id, type, payload }) => {
  if (type === 'created') {
    bots[id] = { id, nick: payload.nick, status: 'connecting', logs: [] }
    renderBotList()
  } else if (type === 'log') {
    if (!bots[id]) return
    bots[id].logs.push(payload)
    if (id === selectedId) {
      consoleLogEl.textContent += payload + '\n'
      consoleLogEl.scrollTop = consoleLogEl.scrollHeight
    }
  } else if (type === 'status') {
    if (!bots[id]) return
    bots[id].status = payload
    renderBotList()
  }
})

document.getElementById('add-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const config = {
    nick: document.getElementById('nick').value.trim(),
    host: document.getElementById('host').value.trim(),
    port: parseInt(document.getElementById('port').value, 10) || 25565,
    version: document.getElementById('version').value,
    authMode: document.getElementById('authMode').value,
    password: document.getElementById('password').value
  }
  const count = parseInt(document.getElementById('count').value, 10)
  await window.api.addBots(config, count)
})

document.getElementById('console-form').addEventListener('submit', (e) => {
  e.preventDefault()
  if (selectedId === null) return
  const input = document.getElementById('console-input')
  const text = input.value.trim()
  if (!text) return
  window.api.sendCommand(selectedId, text)
  input.value = ''
})

document.getElementById('remove-bot-btn').addEventListener('click', () => {
  if (selectedId === null) return
  window.api.removeBot(selectedId)
  delete bots[selectedId]
  selectedId = null
  botPanelEl.classList.add('hidden')
  noBotSelectedEl.classList.remove('hidden')
  renderBotList()
})

document.querySelectorAll('.move-btn').forEach((btn) => {
  const dir = btn.dataset.dir
  const start = () => {
    if (selectedId === null) return
    btn.classList.add('active')
    window.api.setMovement(selectedId, dir, true)
  }
  const stop = () => {
    if (selectedId === null) return
    btn.classList.remove('active')
    window.api.setMovement(selectedId, dir, false)
  }
  btn.addEventListener('mousedown', start)
  btn.addEventListener('mouseup', stop)
  btn.addEventListener('mouseleave', stop)
  btn.addEventListener('touchstart', (e) => { e.preventDefault(); start() })
  btn.addEventListener('touchend', (e) => { e.preventDefault(); stop() })
})
