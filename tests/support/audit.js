const pointed = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]'
const marks = ['outlineStyle', 'outlineWidth', 'outlineColor', 'boxShadow', 'backgroundColor', 'borderColor']
const clips = ['hidden', 'clip']
const least = 24
const inset = 2
const large = 24
const largeBold = 18.66
const bold = 700

function tagged(element) {
  const names = [...element.classList].map((name) => '.' + name).join('')
  return element.localName + names + (element.name ? '[' + element.name + ']' : '')
}

function distinct(list) {
  return [...new Set(list)].sort()
}

function seen(selector) {
  return every(selector).filter((element) => shown(element) && !element.disabled)
}

function levels(colour) {
  const [red, green, blue, alpha = 1] = (colour.match(/[\d.]+(?:e-?\d+)?/g) ?? []).map(Number)
  const share = colour.startsWith('color(srgb') ? 255 : 1
  const known = colour.startsWith('rgb') || share === 255
  return known ? { mix: [red * share, green * share, blue * share], alpha } : undefined
}

function over(top, under) {
  return top.mix.map((level, index) => level * top.alpha + under[index] * (1 - top.alpha))
}

function ground(element) {
  const layers = []
  for (let each = element; each; each = each.parentElement) {
    const layer = levels(getComputedStyle(each).backgroundColor)
    if (layer && layer.alpha > 0) layers.push(layer)
    if (layer && layer.alpha === 1) break
  }
  return layers.reduceRight((under, layer) => over(layer, under), [255, 255, 255])
}

function light(mix) {
  const [red, green, blue] = mix.map((level) => {
    const share = level / 255
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(one, other) {
  const [dark, bright] = [light(one), light(other)].sort((left, right) => left - right)
  return (bright + 0.05) / (dark + 0.05)
}

function needed(style) {
  const size = parseFloat(style.fontSize)
  return size >= large || (size >= largeBold && Number(style.fontWeight) >= bold) ? 3 : 4.5
}

function faintness(element, style) {
  const back = ground(element)
  const ink = levels(style.color)
  const ratio = ink ? contrast(over(ink, back), back) : 0
  const where = [tagged(element.parentElement), tagged(element)].join(' > ')
  return ratio < needed(style) ? [where, ratio.toFixed(2)].join(' ') : ''
}

function said(control) {
  const hidden = [...control.querySelectorAll('.unseen')].map((each) => each.innerText).join('')
  return /[\p{L}\p{N}]{2}/u.test(control.innerText.replace(hidden, ''))
}

function reached(target) {
  return (target.type === 'checkbox' && target.closest('label')) || target
}

function circled(target) {
  const { x, y, width, height } = reached(target).getBoundingClientRect()
  return { x: x + width / 2, y: y + height / 2, small: width < least || height < least, width, height }
}

function crowded(target, others) {
  const own = circled(target)
  return others.some((other) => {
    const { left, right, top, bottom } = reached(other).getBoundingClientRect()
    const near = circled(other)
    const reach = near.small ? least : least / 2
    const apart = Math.hypot(near.x - own.x, near.y - own.y)
    const nearX = Math.max(left, Math.min(own.x, right))
    const nearY = Math.max(top, Math.min(own.y, bottom))
    return near.small ? apart < reach : Math.hypot(nearX - own.x, nearY - own.y) < reach
  })
}

function inline(target) {
  return target.localName === 'a' && [...target.parentElement.childNodes].some((node) => {
    return node.nodeType === Node.TEXT_NODE && node.textContent.trim()
  })
}

function look(element) {
  const style = getComputedStyle(element)
  const before = getComputedStyle(element, '::before')
  return [...marks.map((mark) => style[mark]), before.backgroundColor, before.boxShadow, before.outlineStyle].join()
}

function focused(act) {
  document.activeElement?.blur()
  return seen(pointed).flatMap((element) => {
    const plain = look(element)
    element.focus()
    const found = document.activeElement === element ? act(element, plain) : ''
    element.blur()
    return found ? [found] : []
  })
}

function painted(above, element) {
  for (let each = above; each && !each.contains(element); each = each.parentElement) {
    const layer = levels(getComputedStyle(each).backgroundColor)
    if (layer && layer.alpha > 0) return true
  }
  return false
}

function lost(element, above) {
  const tied = !above || element.contains(above) || above.closest('label')?.contains(element)
  return !tied && painted(above, element)
}

function hidden(element) {
  const { left, top, right, bottom } = element.getBoundingClientRect()
  const middle = [(left + right) / 2, (top + bottom) / 2]
  const corners = [[left + inset, top + inset], [right - inset, top + inset], [left + inset, bottom - inset],
    [right - inset, bottom - inset]]
  const above = [middle, ...corners].map(([x, y]) => document.elementFromPoint(x, y))
  return above.every((each) => lost(element, each)) ? [tagged(element), tagged(above[0])].join(' under ') : ''
}

function tiny(element) {
  const { width, height } = element.getBoundingClientRect()
  return width <= 1 || height <= 1
}

function read(node) {
  const parent = node.parentElement
  const seen = parent.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !tiny(parent)
  return seen && node.textContent.trim() !== ''
}

function inked(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const rects = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const range = document.createRange()
    range.selectNodeContents(node)
    if (read(node)) rects.push(...range.getClientRects())
  }
  return rects
}

function clipped(element) {
  const { overflowX, overflowY } = getComputedStyle(element)
  if (tiny(element) || ![overflowX, overflowY].some((each) => clips.includes(each))) return false
  const { left, top, right, bottom } = element.getBoundingClientRect()
  return inked(element).some((ink) => {
    return ink.right > right + 1 || ink.bottom > bottom + 1 || ink.left < left - 1 || ink.top < top - 1
  })
}

Object.assign(globalThis.probes, {
  faint() {
    const texts = every('body *').filter((element) => shown(element) && worded(element) && !element.disabled)
    return distinct(texts.map((element) => faintness(element, getComputedStyle(element))).filter(Boolean))
  },
  cramped() {
    const targets = seen(pointed).filter((target) => !inline(target))
    const tight = targets.filter((target) => {
      return circled(target).small && crowded(target, targets.filter((other) => other !== target))
    })
    return distinct(tight.map((target) => [tagged(target), Math.round(circled(target).width),
      Math.round(circled(target).height)].join(' ')))
  },
  unmarked() {
    return distinct(focused((element, plain) => (look(element) === plain ? tagged(element) : '')))
  },
  covered() {
    return distinct(focused((element) => hidden(element)))
  },
  mouseOnly() {
    const hands = every('body *').filter((element) => {
      const own = getComputedStyle(element).cursor === 'pointer'
      const whole = element.closest('tr') ?? element
      const keyed = element.closest(pointed) || element.closest('label') || whole.querySelector(pointed)
      return own && shown(element) && !keyed
    })
    return distinct(hands.filter((element) => !hands.includes(element.parentElement)).map(tagged))
  },
  mislabelled() {
    const labelled = seen(pointed).filter((element) => element.hasAttribute('aria-label'))
    const named = labelled.filter((element) => /[\p{L}\p{N}]{2}/u.test(element.textContent))
    const told = (element) => element.getAttribute('aria-label').toLowerCase()
    const read = (element) => element.textContent.trim().replace(/\s+/g, ' ').toLowerCase()
    return distinct(named.filter((element) => !told(element).includes(read(element))).map(tagged))
  },
  pale() {
    const fields = seen('input:not([type="checkbox"]), select, textarea').filter((field) => {
      const around = ground(field.parentElement)
      const edge = levels(getComputedStyle(field).borderTopColor)
      const edged = edge && contrast(over(edge, around), around) >= 3
      return !edged && contrast(ground(field), around) < 3
    })
    return distinct(fields.map(tagged))
  },
  dim(selector) {
    const page = ground(one('main'))
    const flat = seen(selector).filter((each) => contrast(ground(each), page) < 3)
    return distinct(flat.map((each) => [tagged(each.parentElement), tagged(each)].join(' > ')))
  },
  untabbed(selector) {
    return distinct(seen(selector).filter((each) => each.tabIndex < 0).map(tagged))
  },
  wordless() {
    const drawn = seen('a[href], button, summary').filter((control) => control.checkVisibility())
    return distinct(drawn.filter((control) => !said(control) && !control.title.trim()).map(tagged))
  },
  spilling() {
    const loose = every('body *').filter((element) => shown(element) && !element.closest('table, dialog'))
    return distinct(loose.filter((element) => element.getBoundingClientRect().right > innerWidth + 1).map(tagged))
  },
  sideways() {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth
  },
  cut() {
    return distinct(every('body *').filter((element) => shown(element) && clipped(element)).map(tagged))
  },
  spaced() {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync('* { line-height: 1.5 !important; letter-spacing: 0.12em !important; ' +
      'word-spacing: 0.16em !important } p { margin-bottom: 2em !important }')
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
  },
  whole() {
    seen('.all input').forEach((box) => box.checked || box.click())
  },
  unveil() {
    every('dialog').forEach((popup) => popup.show())
  },
  room(selector) {
    const { width, height } = one(selector).getBoundingClientRect()
    return [Math.round(width), Math.round(height)]
  },
})
