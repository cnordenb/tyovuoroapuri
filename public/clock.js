const sizes = [86400, 3600, 60, 1]
const tick = 1000
const digits = 2
const units = [...document.querySelectorAll('.clock span')]
const first = units.reduce((total, unit, index) => total + Number(unit.textContent) * sizes[index + 1], 0)
const started = Date.now()

function show() {
  const now = first + Math.floor((Date.now() - started) / tick)
  if (now >= sizes[0]) {
    location.reload()
    return
  }
  units.forEach((unit, index) => {
    unit.textContent = String(Math.floor((now % sizes[index]) / sizes[index + 1])).padStart(digits, '0')
  })
}

setInterval(show, tick)
