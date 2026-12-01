const clock = document.querySelector('.clock')
const [date, ...units] = clock.querySelectorAll('span')
const { stamp, zone, format } = clock.dataset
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

function read() {
  const moment = formatter.formatToParts(new Date(Date.now() + ahead))
  return Object.fromEntries(moment.map(({ type, value }) => [type, value]))
}

function turned(today) {
  const before = date.textContent
  date.textContent = today
  return renews && before !== today
}

function show() {
  const parts = read()
  units.forEach((unit) => {
    unit.textContent = parts[unit.dataset.part]
  })
  if (turned(format.replace(token, (whole, name) => parts[name]))) location.reload()
}

setInterval(show, tick)
