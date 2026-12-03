const form = document.querySelector('.finder')
const said = document.querySelector('.said')
const token = '{count}'
const wait = 150
let timer
let turn = 0

async function fetched(route) {
  const reply = await fetch(route)
  return new DOMParser().parseFromString(await reply.text(), 'text/html').querySelector('#list')
}

function show(route, list) {
  document.documentElement.classList.remove('loading')
  if (!list) return location.assign(route)
  document.querySelector('#list').replaceWith(list)
  said.textContent = said.dataset.found.replace(token, list.querySelectorAll('tbody tr').length)
  history.replaceState(null, '', route)
}

async function renew() {
  const mine = ++turn
  const route = location.pathname + '?' + new URLSearchParams(new FormData(form))
  document.documentElement.classList.add('loading')
  const list = await fetched(route)
  if (mine === turn) show(route, list)
}

form.addEventListener('input', () => {
  clearTimeout(timer)
  timer = setTimeout(renew, wait)
})
