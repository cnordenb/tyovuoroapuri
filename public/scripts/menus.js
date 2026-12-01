document.addEventListener('click', (event) => {
  document.querySelectorAll('.menu[open]').forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false
  })
})

document.addEventListener('click', (event) => {
  const button = event.target.closest('[commandfor]')
  if (!button || 'commandForElement' in button) return
  const popup = document.getElementById(button.getAttribute('commandfor'))
  if (button.getAttribute('command') === 'close') popup.close()
  else popup.showModal()
})
