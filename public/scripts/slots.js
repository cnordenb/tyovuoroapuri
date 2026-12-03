let first = null
let last = null

function lane(slot) {
  return [...document.querySelectorAll('.slot')].filter((other) => other.dataset.lane === slot.dataset.lane)
}

function picked() {
  const slots = lane(first)
  const ends = [slots.indexOf(first), slots.indexOf(last)].sort((one, other) => one - other)
  return slots.slice(ends[0], ends[1] + 1)
}

function paint(slots) {
  document.querySelectorAll('.picked').forEach((slot) => slot.classList.remove('picked'))
  slots.forEach((slot) => slot.classList.add('picked'))
}

function endOf(slot) {
  return slot.form.querySelector('[data-end]')
}

document.addEventListener('pointerdown', (event) => {
  first = event.target.closest('.slot')
  last = first
  paint(first ? [first] : [])
})

document.addEventListener('pointermove', (event) => {
  const over = first && document.elementFromPoint(event.clientX, event.clientY)?.closest('.slot')
  if (!over || over === last || over.dataset.lane !== first.dataset.lane) return
  last = over
  paint(picked())
})

document.addEventListener('pointerup', () => {
  const slots = first ? picked() : []
  first = null
  if (slots.length < 2) return
  endOf(slots[0]).value = endOf(slots.at(-1)).value
  slots[0].form.requestSubmit()
})

function drop() {
  first = null
  paint([])
}

document.addEventListener('pointercancel', drop)

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && first) drop()
})
