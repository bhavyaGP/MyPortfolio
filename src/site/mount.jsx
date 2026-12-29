import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import App, { PAGES } from './App.jsx'
import pageCss from './page.css?raw'
import chaptersCss from './chapters.css?raw'
import scroll from './scroll.js'
import greeting from './greeting.js'
import swarm from './swarm.js'

const KIT = ['/assets/system.css', '/assets/ui/cards.css', '/assets/motion/motion.css', '/assets/layout/layout.css', '/assets/icons/icon.css', '/assets/diagrams/diagram.css']
const FONT = 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap'
const MONO = 'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&display=swap'
// 60-30-10: 60% paper (--p-bg), 30% ink and surface (--p-ink, --p-surface), 10% green (--p-accent, --p-action); brass stays as --p-inv-accent only
// unslop direction: night-time terminals. Ink neutrals (unslop tokens), one green accent for actions, links and focus.
// Signal-box panel: enamel-plate grey ground, near-black ink, enamel signal blue for actions; lamps (green, amber, red) stay small and lit.
const ROOT = `:root{--p-bg:#ffffff;--p-surface:#f2f2f2;--p-ink:#0a0a0a;--p-muted:#525252;--p-accent:#0a0a0a;--p-accent-ink:#ffffff;--p-action:#0a0a0a;--p-action-ink:#ffffff;--p-inv-bg:#000000;--p-inv-surface:#111111;--p-inv-ink:#ffffff;--p-inv-muted:#a3a3a3;--p-inv-accent:#ffffff;--p-inv-accent-ink:#000000;--p-inv-action:#ffffff;--p-inv-action-ink:#000000;--font-display:"Geist",system-ui,sans-serif;--font-text:"Geist",system-ui,sans-serif;--display-weight:600;--display-tracking:-0.01em;--display-tracking-xl:-0.015em}`

const link = (href) => new Promise((res) => {
  const l = document.createElement('link')
  l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = res
  document.head.append(l)
})
const script = (src) => { const s = document.createElement('script'); s.type = 'module'; s.src = src; document.head.append(s) }

// Liquid glass: every .glass pane bends what sits behind it at its rim, like a drop on a window.
// Chromium takes an SVG filter in backdrop-filter, so each pane gets a displacement map drawn to its own size and corner;
// other browsers keep the CSS blur and rim (page.css). Maps are redrawn when a pane changes size.
const NS = 'http://www.w3.org/2000/svg'
function glassMap(w, h, r, band) {
  const k = 2, cw = Math.ceil(w / k), ch = Math.ceil(h / k)   // half resolution, stretched back by feImage
  const c = document.createElement('canvas'); c.width = cw; c.height = ch
  const ctx = c.getContext('2d'), img = ctx.createImageData(cw, ch), d = img.data
  const hx = w / 2 - r, hy = h / 2 - r
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const px = (i + 0.5) * k - w / 2, py = (j + 0.5) * k - h / 2
    const qx = Math.abs(px) - hx, qy = Math.abs(py) - hy
    const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
    const depth = -(out + Math.min(Math.max(qx, qy), 0) - r)   // distance inside the rounded edge
    let nx = 0, ny = 0, m = 0
    if (depth < band) {
      m = (1 - Math.max(depth, 0) / band) ** 2
      if (qx > 0 && qy > 0) { nx = qx / out; ny = qy / out } else if (qx > qy) nx = 1; else ny = 1
      nx *= Math.sign(px); ny *= Math.sign(py)
    }
    const o = (j * cw + i) * 4
    d[o] = 128 - nx * m * 127; d[o + 1] = 128 - ny * m * 127; d[o + 2] = 128; d[o + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return c.toDataURL()
}
function glass() {
  if (!navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium')) return
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'
  document.body.append(svg)
  let n = 0
  const draw = (el) => {
    const w = el.offsetWidth, h = el.offsetHeight
    if (!w || !h) return
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2)
    const id = el.dataset.glass ||= 'lg' + n++
    const band = Math.min(Math.max(r, 16) * 1.6, 56, w / 3, h / 3)   // the rim's width; the push stays under it so nothing folds over
    let f = svg.getElementById(id)
    if (!f) { f = document.createElementNS(NS, 'filter'); f.id = id; svg.append(f) }
    f.setAttribute('x', 0); f.setAttribute('y', 0); f.setAttribute('width', w); f.setAttribute('height', h)
    f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB')
    f.innerHTML = `<feImage href="${glassMap(w, h, r, band)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`
      + `<feDisplacementMap in="SourceGraphic" in2="m" scale="${Math.round(band * 1.2)}" xChannelSelector="R" yChannelSelector="G"/>`
    el.style.backdropFilter = `url(#${id}) blur(var(--glass-blur)) saturate(1.4) brightness(var(--glass-lift))`
  }
  const ro = new ResizeObserver((es) => es.forEach((e) => draw(e.target)))
  document.querySelectorAll('.glass').forEach((el) => ro.observe(el))
}

export default async function mount() {
  const h = document.documentElement
  const path = location.pathname.replace(/\/+$/, '') || '/', page = PAGES[path]
  if (page) {
    document.title = page.title
    document.querySelector('meta[name="description"]').content = page.about
    document.querySelector('link[rel="canonical"]').href = 'https://www.bhavyaa.dev' + path
  }
  try { h.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') } catch { h.dataset.theme = 'light' }
  h.lang = 'en'
  Object.assign(h.dataset, { type: 'service', radius: 'soft', buttons: 'tonal', motion: '' })
  h.classList.add('m-enter', 'mo-js')
  setTimeout(() => h.classList.add('m-enter-done'), 700)
  setTimeout(() => h.classList.add('mo-safe'), 2500)
  await Promise.all([FONT, MONO, ...KIT].map(link))
  const st = document.createElement('style'); st.textContent = ROOT + pageCss + chaptersCss; document.head.append(st)
  // ponytail: the kit wants header, main and footer straight under <body>, so React renders into body itself
  document.getElementById('root')?.remove()
  flushSync(() => createRoot(document.body).render(<App path={path} />))
  // the cat (neko.js, index.html) only arrives once the Hello intro has gone, then chases the pointer
  const crew = () => { window.neko ||= window.createNeko?.({ fps: 60, speed: 40 }); swarm() }
  const target = !page && location.hash.length > 1 && document.getElementById(location.hash.slice(1))
  if (page || target) crew(); else greeting(crew)   // the intro is for the front door, not for a link to one section
  if (target) {   // the page grows while the kit loads: hold the section in place until it settles or the reader moves
    const hold = new ResizeObserver(() => target.scrollIntoView()), free = () => hold.disconnect()
    hold.observe(document.body)
    const timer = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', timer); setTimeout(free, 2500) } }   // a tab opened in the background draws nothing until it is looked at
    document.addEventListener('visibilitychange', timer); timer()
    ;['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, free, { once: true, passive: true }))
  }
  const url = localStorage.getItem('bhavya_resume_url')
  if (url) document.querySelectorAll('[data-resume]').forEach((a) => a.setAttribute('href', url))
  if (!page) activity()
  videos()
  const setFlip = theme()
  glass()
  scroll({ setFlip })
  ;['/assets/system.js', '/assets/motion/motion.js', '/assets/layout/layout.js', '/assets/diagrams/mount.js'].forEach(script)
}

// GitHub cells and MonkeyType bests (the same sources the old stat cards used); LeetCode is an <img>.
const MT = { 10: [142, 100], 25: [105, 100], 50: [78, 98] }   // static fallback, as before
function activity() {
  const $ = (id) => document.getElementById(id)
  const bests = (b) => {
    $('mt-n').textContent = b[10][0]
    $('mt').innerHTML = Object.entries(b).map(([w, [wpm, acc]]) => `<li><span class="rows__name">${w} words<small>${acc}% accuracy</small></span><span class="rows__value">${wpm} wpm</span></li>`).join('')
  }
  bests(MT)
  fetch('https://github-contributions-api.jogruber.de/v4/bhavyagp?y=last').then((r) => r.json()).then((j) => {
    const days = j.contributions || []
    $('gh-n').textContent = j.total?.lastYear ?? days.reduce((n, d) => n + d.count, 0)
    $('gh').innerHTML = days.slice(-182).map((d) => `<i data-l="${d.level}" title="${d.count} on ${d.date}"></i>`).join('')   // last 26 weeks fill the box
  }).catch(() => {})
  const key = import.meta.env.VITE_MT_APE_KEY   // ponytail: key ships in the bundle, as in the old card; proxy it if it matters
  if (key) fetch('https://api.monkeytype.com/users/Bhavya5678/profile', { headers: { Authorization: `ApeKey ${key}` } }).then((r) => r.json()).then((d) => {
    const pb = d?.data?.personalBests?.words, out = {}
    for (const w of Object.keys(MT)) out[w] = pb?.[w]?.[0] ? [Math.round(pb[w][0].wpm), Math.round(pb[w][0].acc)] : MT[w]
    if (pb) bests(out)
  }).catch(() => {})
}

// Light and dark: the choice is kept; the switch grows a circle from the button, or fades where View Transitions are missing.
// Chapters marked data-flip show the other side (scroll.js calls the returned setFlip), so the window turns night/dawn as you read.
function theme() {
  const root = document.documentElement, btn = document.getElementById('theme-toggle')
  let base = root.dataset.theme === 'dark', flip = false
  const show = () => {
    const dark = base !== flip
    root.dataset.theme = dark ? 'dark' : 'light'
    btn.setAttribute('aria-pressed', base); btn.setAttribute('aria-label', base ? 'Switch to light mode' : 'Switch to dark mode')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#000000' : '#ffffff')
  }
  const set = (dark) => { base = dark; show(); try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch { /* private window */ } }
  show()
  btn.addEventListener('click', (e) => {
    const dark = !base
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return set(dark)
    if (!document.startViewTransition) { root.classList.add('theme-fade'); set(dark); setTimeout(() => root.classList.remove('theme-fade'), 500); return }
    root.style.setProperty('--tx', e.clientX + 'px'); root.style.setProperty('--ty', e.clientY + 'px')
    document.startViewTransition(() => set(dark))
  })
  let fade
  return (f) => {
    if (f === flip) return
    flip = f
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return show()
    root.classList.add('theme-turn'); show()
    clearTimeout(fade); fade = setTimeout(() => root.classList.remove('theme-turn'), 800)
  }
}

// A demo thumbnail plays in place on click; without script the link opens the video on YouTube.
function videos() {
  document.querySelectorAll('a[data-video]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault()
    const f = document.createElement('iframe')
    f.src = a.dataset.video; f.title = a.getAttribute('aria-label'); f.className = 'tile__video'
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true
    a.replaceWith(f)
  }))
}
