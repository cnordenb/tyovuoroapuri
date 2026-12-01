const grid = document.querySelector('.hours')
const box = grid?.closest('.scroll')
const heads = grid ? [...grid.querySelectorAll('.alone')] : []

function crowded() {
  return box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth
}

function lastRow(chip) {
  const rows = [...grid.tBodies[0].rows]
  const last = rows.indexOf(chip.closest('tr')) + Number(chip.dataset.rows) - 1
  return rows[Math.min(last, rows.length - 1)]
}

function stretch(chip) {
  const floor = lastRow(chip).getBoundingClientRect().bottom
  const gap = parseFloat(getComputedStyle(chip.parentElement).paddingBottom)
  chip.style.height = floor - gap - chip.getBoundingClientRect().top + 'px'
}

function settle() {
  heads.forEach((chip) => chip.style.removeProperty('height'))
  grid.classList.remove('folded')
  grid.classList.add('fitted')
  if (crowded()) grid.classList.replace('fitted', 'folded')
  else heads.forEach(stretch)
}

function fit() {
  if (!document.querySelector('dialog[open], .unfolded')) settle()
}

function rowOf(target) {
  return target.closest('form, .chip') ? null : target.closest('.folded tbody tr')
}

function mark(row, open) {
  row.classList.toggle('unfolded', open)
  row.querySelectorAll('.count').forEach((count) => count.setAttribute('aria-expanded', open))
}

function room(row) {
  const below = box.getBoundingClientRect().bottom - row.getBoundingClientRect().top
  row.style.setProperty('--room', below + 'px')
}

function toggle(row) {
  const open = !row.classList.contains('unfolded')
  grid.querySelectorAll('.unfolded').forEach((other) => mark(other, false))
  room(row)
  mark(row, open)
}

function unfold(event) {
  const row = rowOf(event.target)
  if (row) toggle(row)
}

function start() {
  settle()
  addEventListener('resize', fit)
  grid.addEventListener('click', unfold)
}

if (grid) start()
