// The build crew: named cursors that drag a selection box over each block as it scrolls in, like a design tool,
// and the block is wiped in under the box. Esc or "Skip build" shows everything at once; reduced motion skips it.
const CREW = ['Wire', 'Grain', 'Shutter', 'Fixer', 'Peg']
const TARGETS = 'main .section .statement, main .section .ledger, main .section .glass, main .section .arch, main .section h2'
const ARROW = '<svg width="16" height="18" viewBox="0 0 16 18"><path d="M1 1l13 7.5-6 1.4L5.5 16z" style="fill:var(--ink);stroke:var(--win)" stroke-width="1.2" stroke-linejoin="round"/></svg>'
const ease = 'cubic-bezier(.65,0,.35,1)'

export default function swarm() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  // ponytail: nested matches (a h2 inside a .glass) are dropped so one block is built once
  const els = [...document.querySelectorAll(TARGETS)].filter((e, _, all) => !all.some((o) => o !== e && o.contains(e)))
  if (!els.length) return
  const layer = document.createElement('div'); layer.className = 'swarm'; layer.setAttribute('aria-hidden', 'true')
  const skip = document.createElement('button'); skip.className = 'swarm__skip'; skip.type = 'button'; skip.innerHTML = 'Skip build <kbd>Esc</kbd>'
  document.body.append(layer, skip)
  const bots = CREW.map((name) => {
    const c = document.createElement('div'); c.className = 'swarm__cur'
    c.innerHTML = ARROW + `<span>${name}</span>`
    layer.append(c)
    return { c, busy: Promise.resolve() }
  })
  let n = 0, off = false, live = 0, built = 0
  els.forEach((e) => e.classList.add('sw-wait'))
  const reveal = (e) => { e.classList.remove('sw-wait'); e.style.clipPath = '' }
  const stop = () => { off = true; io.disconnect(); els.forEach(reveal); layer.remove(); skip.remove(); removeEventListener('keydown', key) }
  const key = (ev) => { if (ev.key === 'Escape') stop() }
  addEventListener('keydown', key); skip.addEventListener('click', stop)
  const build = async (bot, e) => {
    if (off) return
    live++; skip.classList.add('on')
    const r = e.getBoundingClientRect(), x = r.left + scrollX, y = r.top + scrollY, w = r.width, h = r.height
    if (!bot.c.classList.contains('on')) { bot.c.style.translate = `${x + w * Math.random()}px ${scrollY + innerHeight + 20}px`; bot.c.classList.add('on') }   // first job: walk in from below the fold
    const mv = (to, ms) => bot.c.animate([{ translate: getComputedStyle(bot.c).translate }, { translate: to }], { duration: ms, easing: ease, fill: 'forwards' }).finished.then(() => { bot.c.style.translate = to })
    await mv(`${x}px ${y}px`, 520)
    if (off) return
    const own = getComputedStyle(e).borderRadius, rad = parseFloat(own) ? own : '12px', p = parseFloat(own) ? 0 : 8   // the box takes the block's own corners; square blocks get a soft 12px
    const box = document.createElement('div'); box.className = 'swarm__box'; box.style.cssText = `left:${x - p}px;top:${y - p}px;border-radius:${rad}`
    const tag = document.createElement('b'); box.append(tag); layer.append(box)
    const t0 = performance.now(), D = 700
    const tick = (t) => { const k = Math.min(1, (t - t0) / D), q = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2
      box.style.width = (w + 2 * p) * q + 'px'; box.style.height = (h + 2 * p) * q + 'px'; tag.textContent = `${Math.round(w * q)} × ${Math.round(h * q)}`
      e.style.clipPath = `inset(0 ${100 - q * 100}% ${100 - q * 100}% 0 round ${rad})`
      if (k < 1 && !off) requestAnimationFrame(tick) }
    requestAnimationFrame(tick)
    await mv(`${x + w + p}px ${y + h + p}px`, D)
    reveal(e)
    box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 250, fill: 'forwards' }).finished.then(() => box.remove())
    await mv(`${x + w + 30}px ${y + h + 24}px`, 400)
    if (--live === 0) skip.classList.remove('on')
    if (++built === els.length) setTimeout(stop, 600)   // nothing left to build: the crew leaves instead of parking on the text
  }
  const io = new IntersectionObserver((es) => es.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return
    io.unobserve(target)
    const bot = bots[n++ % bots.length]
    bot.busy = bot.busy.then(() => build(bot, target))   // each cursor works through its own queue
  }), { rootMargin: '0px 0px -20% 0px' })
  els.forEach((e) => io.observe(e))
}
