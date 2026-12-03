document.addEventListener('click', (event) => {
  document.querySelectorAll('.menu[open]').forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false
  })
})

const said = document.querySelector('.said')
const root = document.documentElement

function tell() {
  const { loading } = said.dataset
  said.textContent = root.classList.contains('loading') ? loading : said.textContent.replace(loading, '')
}

new MutationObserver(tell).observe(root, { attributeFilter: ['class'] })

addEventListener('beforeunload', () => document.documentElement.classList.add('loading'))

addEventListener('pageshow', () => document.documentElement.classList.remove('loading'))

document.addEventListener('click', (event) => {
  const button = event.target.closest('[commandfor]')
  if (!button || 'commandForElement' in button) return
  const popup = document.getElementById(button.getAttribute('commandfor'))
  if (button.getAttribute('command') === 'close') popup.close()
  else popup.showModal()
})
