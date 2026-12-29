// The build crew: named cursors that drag a selection box over each block as it scrolls in, like a design tool,
// and the block is wiped in under the box. Esc or "Skip build" shows everything at once; reduced motion skips it.
// name, light tint, main colour: fixed per agent, so each keeps its colour all session. White text on every main colour passes 4.5:1.
const CREW = [['Wire', '#4f8bff', '#2459e6'], ['Grain', '#ff9a3d', '#c9430a'], ['Shutter', '#a97bff', '#7a35ea'], ['Fixer', '#2fd08a', '#07794c'], ['Peg', '#ff6fb1', '#d01f70']]
const TARGETS = 'main .section .statement, main .section .ledger, main .section .glass, main .section .arch, main .section h2'
const arrow = (id) => `<svg width="20" height="22" viewBox="-1 -1 18 20"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop style="stop-color:var(--tint)"/><stop offset=".75" style="stop-color:var(--hue)"/></linearGradient></defs><path d="M1 1l13 7.5-6 1.4L5.5 16z" fill="url(#${id})" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>`

export default function swarm() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  // ponytail: nested matches (a h2 inside a .glass) are dropped so one block is built once
  const els = [...document.querySelectorAll(TARGETS)].filter((e, _, all) => e.offsetWidth && !all.some((o) => o !== e && o.contains(e)))
  if (!els.length) return
  const layer = document.createElement('div'); layer.className = 'swarm'; layer.setAttribute('aria-hidden', 'true')
  const skip = document.createElement('button'); skip.className = 'swarm__skip'; skip.type = 'button'; skip.innerHTML = 'Skip build <kbd>Esc</kbd>'
  document.body.append(layer, skip)
  const bots = CREW.map(([name, tint, hue]) => {
    const c = document.createElement('div'); c.className = 'swarm__cur'
    const paint = (el) => { el.style.setProperty('--tint', tint); el.style.setProperty('--hue', hue) }
    paint(c)
    c.innerHTML = arrow('cur-' + name) + `<span>${name}</span>`
    layer.append(c)
    return { c, paint, busy: Promise.resolve() }
  })
  let n = 0, off = false, live = 0, built = 0
  els.forEach((e) => e.classList.add('sw-wait'))
  const reveal = (e) => { e.classList.remove('sw-wait'); e.style.clipPath = '' }
  const stop = () => { off = true; io.disconnect(); els.forEach(reveal); layer.remove(); skip.remove(); removeEventListener('keydown', key) }
  const key = (ev) => { if (ev.key === 'Escape') stop() }
  addEventListener('keydown', key); skip.addEventListener('click', stop)
  const frames = (ms, draw) => new Promise((done) => {   // draw(0..1), eased, once a frame
    const t0 = performance.now()
    const tick = (t) => {
      if (off) return done()
      const k = Math.min(1, Math.max(0, (t - t0) / ms)); draw(k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)
      if (k < 1) requestAnimationFrame(tick); else done()
    }
    requestAnimationFrame(tick)
  })
  // where the block is right now: its real size, centre and tilt, read every frame so the box stays on it while things move
  const spot = (e) => {
    const r = e.getBoundingClientRect(), w = e.offsetWidth, h = e.offsetHeight, a = parseFloat(getComputedStyle(e).rotate) || 0
    const cx = r.left + r.width / 2 + scrollX, cy = r.top + r.height / 2 + scrollY, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180)
    return { w, h, a, cx, cy, at: (x, y) => [cx + (x - w / 2) * c - (y - h / 2) * s, cy + (x - w / 2) * s + (y - h / 2) * c] }
  }
  const build = async (bot, e) => {
    if (off) return
    const seen = e.getBoundingClientRect()
    if (seen.top >= innerHeight) return io.observe(e)   // moved back below the screen (the page was still loading): wait for it again
    if (seen.bottom > 0) {   // already scrolled past while the cursor was busy: just show it
      live++; skip.classList.add('on')
      const put = ([x, y]) => { bot.x = x; bot.y = y; bot.c.style.translate = `${x}px ${y}px` }
      const go = (ms, to) => { const { x, y } = bot; return frames(ms, (q) => { const [tx, ty] = to(); put([x + (tx - x) * q, y + (ty - y) * q]) }) }
      if (!bot.c.classList.contains('on')) { put([seen.left + seen.width * Math.random(), scrollY + innerHeight + 20]); bot.c.classList.add('on') }   // first job: walk in from below the fold
      const own = getComputedStyle(e).borderRadius, round = parseFloat(own) > 0, rad = round ? own : '12px', p = round ? 0 : 8   // the box takes the block's own corners; square blocks get a soft 12px
      await go(520, () => spot(e).at(-p, -p))
      if (off) return
      const box = document.createElement('div'), tag = document.createElement('b')
      box.className = 'swarm__box'; box.style.borderRadius = rad; bot.paint(box); box.append(tag); layer.append(box)
      const fit = (q) => {
        const o = spot(e), W = (o.w + 2 * p) * q, H = (o.h + 2 * p) * q
        Object.assign(box.style, { left: o.cx - o.w / 2 - p + 'px', top: o.cy - o.h / 2 - p + 'px', width: W + 'px', height: H + 'px', rotate: o.a + 'deg', transformOrigin: `${o.w / 2 + p}px ${o.h / 2 + p}px` })
        tag.textContent = `${Math.round(o.w * q)} × ${Math.round(o.h * q)}`
        e.style.clipPath = `inset(${-p}px ${o.w + p - W}px ${o.h + p - H}px ${-p}px round ${rad})`   // the wipe's edge is the box's edge
        return o.at(W - p, H - p)
      }
      bot.c.classList.add('is-drawing')
      await frames(700, (q) => put(fit(q)))
      bot.c.classList.remove('is-drawing')
      reveal(e)
      box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 250, fill: 'forwards' })
      await Promise.all([frames(650, () => { fit(1); reveal(e) }).then(() => box.remove()), go(400, () => { const o = spot(e); return o.at(o.w + 30, o.h + 24) })])
      if (--live === 0) skip.classList.remove('on')
    }
    reveal(e)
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
