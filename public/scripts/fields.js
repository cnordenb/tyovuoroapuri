function step(button, field) {
  if (button.dataset.step > 0) field.stepUp()
  else field.stepDown()
}

function stepping(box) {
  const field = box.querySelector('input')
  box.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => step(button, field)))
  box.classList.add('ready')
}

function below(limit) {
  const [number] = crypto.getRandomValues(new Uint32Array(1))
  return number % limit
}

function shuffled(letters) {
  for (let last = letters.length - 1; last > 0; last -= 1) {
    const other = below(last + 1)
    const moved = letters[last]
    letters[last] = letters[other]
    letters[other] = moved
  }
  return letters
}

function generate(sets, length) {
  const letters = sets.map((set) => set[below(set.length)])
  const every = sets.join('')
  while (letters.length < length) letters.push(every[below(every.length)])
  return shuffled(letters).join('')
}

function show(box, field) {
  field.type = 'text'
  field.value = generate(box.dataset.sets.split(' '), Number(box.dataset.length))
}

function generating(box) {
  const field = box.querySelector('input')
  box.querySelector('button').addEventListener('click', () => show(box, field))
  box.classList.add('ready')
}

function backwards(early, late) {
  return late.value !== '' && late.value <= early.value
}

function judge(early, late) {
  late.setCustomValidity(backwards(early, late) ? late.dataset.fault : '')
}

function ordering(late) {
  const early = late.form.elements[late.dataset.after]
  late.form.addEventListener('input', () => judge(early, late))
  judge(early, late)
}

document.querySelectorAll('.stepper').forEach(stepping)
document.querySelectorAll('[data-after]').forEach(ordering)
document.querySelectorAll('.generated').forEach(generating)
