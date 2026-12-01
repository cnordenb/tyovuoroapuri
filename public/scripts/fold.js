const grid = document.querySelector('.hours')
const box = grid?.closest('.scroll')
const all = document.querySelector('.all')
const heads = grid ? [...grid.querySelectorAll('.alone')] : []
const rows = grid ? [...grid.tBodies[0].rows] : []
const sizes = ['tight', 'short']
let chosen = grid?.querySelector('tbody .now')

function crowded() {
  return box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth
}

function lastRow(chip) {
  const last = rows.indexOf(chip.closest('tr')) + Number(chip.dataset.rows) - 1
  return rows[Math.min(last, rows.length - 1)]
}

function shrink(chip, size) {
  if (chip.scrollHeight > chip.clientHeight) chip.classList.add(size)
}

function stretch(chip) {
  const floor = lastRow(chip).getBoundingClientRect().bottom
  const gap = parseFloat(getComputedStyle(chip.parentElement).paddingBottom)
  chip.style.height = floor - gap - chip.getBoundingClientRect().top + 'px'
  sizes.forEach((size) => shrink(chip, size))
}

function loosen(chip) {
  chip.style.removeProperty('height')
  chip.classList.remove(...sizes)
}

function mark(row, open) {
  row.classList.toggle('unfolded', open)
  row.querySelectorAll('.count').forEach((count) => count.setAttribute('aria-expanded', open))
}

function around(cell) {
  const { paddingTop, paddingBottom, borderTopWidth, borderBottomWidth } = getComputedStyle(cell)
  return [paddingTop, paddingBottom, borderTopWidth, borderBottomWidth].reduce((sum, side) => sum + parseFloat(side), 0)
}

function filled(held) {
  return held.offsetHeight + around(held.parentElement)
}

function least(row) {
  const [head] = row.cells
  return parseFloat(getComputedStyle(head).lineHeight) + around(head)
}

function slackOf(base, at, least) {
  return base.map((height, index) => (index > at ? Math.max(0, height - least) : 0))
}

function shared(base, at, slack, want) {
  const spare = slack.reduce((sum, each) => sum + each, 0)
  const own = Math.min(Math.max(base[at], want), base[at] + spare)
  const part = (own - base[at]) / (spare || 1)
  const heights = base.map((height, index) => height - part * slack[index])
  heights[at] = own
  return heights
}

function unfold(row) {
  const base = rows.map((each) => each.getBoundingClientRect().height)
  const at = rows.indexOf(row)
  mark(row, true)
  const want = Math.max(0, ...[...row.querySelectorAll('.held')].map(filled))
  const heights = shared(base, at, slackOf(base, at, least(row)), want)
  rows.forEach((each, index) => (each.style.height = heights[index] + 'px'))
  row.style.setProperty('--room', heights[at] - around(row.cells[1]) + 'px')
}

function reset(row) {
  row.style.cssText = ''
  mark(row, false)
}

function fold() {
  grid.classList.replace('fitted', 'folded')
  if (chosen) unfold(chosen)
}

function lay() {
  grid.classList.add('fitted')
  if (crowded()) fold()
  else heads.forEach(stretch)
}

function settle() {
  heads.forEach(loosen)
  rows.forEach(reset)
  grid.classList.remove('folded', 'fitted')
  if (!all.control.checked) lay()
}

function fit() {
  if (!document.querySelector('dialog[open]')) settle()
}

function rowOf(target) {
  return target.closest('form, .chip') ? null : target.closest('.folded tbody tr')
}

function pick(row) {
  chosen = row === chosen ? null : row
  settle()
}

function choose(event) {
  const row = rowOf(event.target)
  if (row) pick(row)
}

function start() {
  all.hidden = false
  settle()
  addEventListener('resize', fit)
  grid.addEventListener('click', choose)
  all.addEventListener('change', settle)
}

if (grid) start()
