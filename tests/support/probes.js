const channels = ['red', 'green', 'blue']
const edge = 3
const watched = { childList: true, characterData: true, subtree: true }

function one(selector) {
  return document.querySelector(selector)
}

function every(selector) {
  return [...document.querySelectorAll(selector)]
}

function box(selector) {
  return one(selector).getBoundingClientRect()
}

function shown(element) {
  return element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible'
}

function worded(element) {
  return [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim())
}

function scrolling(element) {
  const { overflowY } = getComputedStyle(element)
  return ['auto', 'scroll'].includes(overflowY) && element.scrollHeight > element.clientHeight
}

globalThis.probes = {
  centre(selector) {
    one(selector).scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const { x, y, width, height } = box(selector)
    return [x + width / 2, y + height / 2]
  },
  count(selector) {
    return every(selector).filter(shown).length
  },
  texts(selector) {
    return every(selector).map((each) => each.textContent.trim().replace(/\s+/g, ' '))
  },
  style(selector, property) {
    return getComputedStyle(one(selector))[property]
  },
  styles(selector, properties) {
    return properties.map((property) => getComputedStyle(one(selector))[property])
  },
  hue(selector) {
    const levels = getComputedStyle(one(selector)).backgroundColor.match(/\d+/g).slice(0, channels.length).map(Number)
    return channels[levels.indexOf(Math.max(...levels))]
  },
  offCentre(selector, frame) {
    const inner = box(selector)
    const outer = box(frame)
    return Math.round(Math.abs(inner.x + inner.width / 2 - outer.x - outer.width / 2))
  },
  leftOf(left, right) {
    return box(left).right <= box(right).left + 1
  },
  cornered(selector, frame) {
    const inner = box(selector)
    const outer = box(frame)
    return Math.round(Math.max(outer.right - inner.right, inner.top - outer.top))
  },
  hit(selector) {
    const { x, y, width, height } = box(selector)
    return document.elementFromPoint(x + width / 2, y + height / 2)?.localName
  },
  overlaid(selector, other) {
    const { x, width, bottom } = box(selector)
    const top = one(selector).contains(document.elementFromPoint(x + width / 2, bottom - edge))
    return top && bottom > box(other).top
  },
  scrolledTop(selector) {
    const parts = every('*').filter(scrolling)
    parts.forEach((part) => part.scrollTo(0, part.scrollHeight))
    return parts.some((part) => part.scrollTop > 0) ? Math.round(box(selector).top) : -1
  },
  bare() {
    const parts = every('*').filter(scrolling)
    return parts.length > 0 ? parts.filter((part) => part.offsetWidth - part.clientWidth < 2).length : -1
  },
  unlettered(family, weight) {
    const strays = every('body *').filter((element) => {
      const { fontFamily, fontWeight } = getComputedStyle(element)
      return shown(element) && worded(element) && !(fontFamily.includes(family) && fontWeight === weight)
    })
    return [...new Set(strays.map((element) => element.localName))]
  },
  fontReady(font) {
    return document.fonts.ready.then(() => document.fonts.check(font))
  },
  top(selector) {
    return Math.round(box(selector).top)
  },
  height(selector) {
    return Math.round(box(selector).height)
  },
  under(upper, lower) {
    return box(lower).top >= box(upper).bottom - 1
  },
  above(selector) {
    const { y, height } = box(selector)
    return y + height / 2 < innerHeight / 2
  },
  ticks(selector, patience) {
    return new Promise((resolve) => {
      new MutationObserver(() => resolve(true)).observe(one(selector), watched)
      setTimeout(() => resolve(false), patience)
    })
  },
  leaving(wait, glass) {
    dispatchEvent(new Event('beforeunload'))
    return [getComputedStyle(one(wait)).display, getComputedStyle(one(glass)).animationName]
  },
  choose(selector, value) {
    one(selector).value = value
    one(selector).dispatchEvent(new Event('input', { bubbles: true }))
  },
  asked(name) {
    return new URLSearchParams(location.search).get(name)
  },
  unlucky() {
    crypto.getRandomValues = (numbers) => numbers.fill(0)
  },
  veiled(selector, clear) {
    const popup = one(selector)
    return popup.matches(':modal') && getComputedStyle(popup, '::backdrop').backgroundColor !== clear
  },
  kind(selector) {
    return one(selector).type
  },
  value(selector) {
    return one(selector).value
  },
}
