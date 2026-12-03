function narrow(seek, list, names) {
  const sought = seek.value.trim().toLowerCase()
  list.replaceChildren(...names.filter((option) => option.text.toLowerCase().includes(sought)))
  list.selectedIndex = sought ? 0 : -1
}

function place(seek, list) {
  const field = seek.getBoundingClientRect()
  list.style.top = field.bottom + 'px'
  list.style.left = field.left + 'px'
  list.style.width = field.width + 'px'
  list.style.maxHeight = innerHeight - field.bottom + 'px'
}

function unfold(seek, open) {
  seek.parentElement.classList.toggle('shut', !open)
  seek.setAttribute('aria-expanded', open)
}

function enter(seek, list, names) {
  seek.value = ''
  narrow(seek, list, names)
  place(seek, list)
  unfold(seek, true)
}

function leave(event, box, seek) {
  if (box.contains(event.relatedTarget)) return
  seek.value = ''
  unfold(seek, false)
  box.closest('.seat').classList.remove('swapping')
}

function reach(event, seek, list) {
  if (event.key !== 'ArrowDown') return
  unfold(seek, true)
  list.focus()
}

function shuts(event, seek) {
  return event.key === 'Escape' && seek.getAttribute('aria-expanded') === 'true'
}

function close(event, seek) {
  if (!shuts(event, seek)) return
  event.preventDefault()
  seek.focus()
  unfold(seek, false)
}

function ask(sure, chosen) {
  sure.querySelector('.chosen').textContent = chosen.text
  sure.showModal()
}

function send(list) {
  const sure = list.form.querySelector('dialog')
  if (sure) [...list.selectedOptions].forEach((chosen) => ask(sure, chosen))
  else list.form.requestSubmit()
}

function pick(event, list) {
  if (event.target.matches('option')) send(list)
}

function press(event, list) {
  if (event.key === 'Enter') send(list)
}

function choosing(box) {
  const seek = box.querySelector('.seek')
  const list = box.querySelector('select')
  const names = [...list.options]
  seek.addEventListener('focus', () => enter(seek, list, names))
  seek.addEventListener('input', () => narrow(seek, list, names))
  seek.addEventListener('input', () => unfold(seek, true))
  seek.addEventListener('keydown', (event) => reach(event, seek, list))
  box.addEventListener('keydown', (event) => close(event, seek))
  list.addEventListener('click', (event) => pick(event, list))
  list.addEventListener('keydown', (event) => press(event, list))
  box.addEventListener('focusout', (event) => leave(event, box, seek))
  document.addEventListener('scroll', () => place(seek, list), true)
  addEventListener('resize', () => place(seek, list))
  box.classList.add('ready')
}

function seat(button) {
  const popup = document.getElementById(button.getAttribute('commandfor'))
  const [seek] = popup.querySelectorAll('.vacant .seek')
  button.addEventListener('click', () => setTimeout(() => seek.focus()))
}

function open(seat) {
  seat.classList.add('swapping')
  seat.querySelector('.seek').focus()
}

function swapping(button) {
  button.addEventListener('click', () => open(button.closest('.seat')))
}

document.querySelectorAll('.choose').forEach(choosing)
document.querySelectorAll('.swap').forEach(swapping)
document.querySelectorAll('.assign').forEach(seat)
