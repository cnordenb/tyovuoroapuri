const form = document.querySelector('#newshift form')

document.addEventListener('click', (event) => {
  const slot = event.target.closest('.slot')
  if (!slot) return
  form.reset()
  form.elements.date.value = slot.dataset.date
  form.elements.start_time.value = slot.dataset.start
})
