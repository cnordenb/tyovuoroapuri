const clock = document.querySelector('.clock')
const ending = document.querySelector('#ending')
const [date, ...units] = clock.querySelectorAll('span')
const { stamp, zone, format, warns } = clock.dataset
const ahead = Number(stamp) - Date.now()
const renews = document.querySelector('.grid') !== null
const token = /\{(\w+)\}/g
const tick = 1000
const paired = '2-digit'
const formatter = new Intl.DateTimeFormat(document.documentElement.lang, {
  timeZone: zone,
  hourCycle: 'h23',
  year: 'numeric',
  month: paired,
  day: paired,
  hour: paired,
  minute: paired,
  second: paired,
})
let warnsAt = Number(warns) || Infinity
let stale = false
let changed = false

function read() {
  const moment = formatter.formatToParts(new Date(Date.now() + ahead))
  return Object.fromEntries(moment.map(({ type, value }) => [type, value]))
}

function busy() {
  return changed || document.querySelector('dialog[open]') !== null
}

function aged(today) {
  const before = date.textContent
  date.textContent = today
  return renews && before !== today
}

function rested() {
  return stale && !busy()
}

function turned(today) {
  if (aged(today)) stale = true
  return rested()
}

function warn() {
  if (Date.now() + ahead < warnsAt) return
  warnsAt = Infinity
  ending.showModal()
}

function show() {
  const parts = read()
  units.forEach((unit) => {
    unit.textContent = parts[unit.dataset.part]
  })
  warn()
  if (turned(format.replace(token, (whole, name) => parts[name]))) location.reload()
}

document.addEventListener('input', () => {
  changed = true
})
setInterval(show, tick)
