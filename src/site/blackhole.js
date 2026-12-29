// The hero figure: a black hole, ray traced in one fragment shader (WebGL2, no library).
// Every pixel fires a light ray and bends it by Schwarzschild gravity (a = -1.5 h^2 r / r^5, horizon at r = 1). The disk is three flat rings; the arcs over
// and under the shadow, and the thin ring at its edge, are its own light bent round the hole. The side turning towards you is brighter.
// Scrolling the hero is the fall: the camera drops from 26 radii to the horizon, the card goes in first, and the page comes back on the far side.
const VERT = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`
const FRAG = `#version 300 es
precision highp float;
uniform vec2 size, mid; uniform vec4 pane; uniform float gone; uniform float time, open, tilt, roll, light, lens, cam, fade;
out vec4 frag;
const float IN = 2.7, OUT = 8.2;

float hash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
// gas drawn out into rings: fine across the radius, long around it
float gas(float r, float a) {
  vec2 c = vec2(cos(a), sin(a));
  return .5 * noise(vec3(r * 3.2, c * 1.6)) + .3 * noise(vec3(r * 9., c * 2.6 + 7.)) + .2 * noise(vec3(r * 24., c * 3.4 + 19.));
}
// inner gas orbits faster, which would wind the rings up for ever: two copies take turns, each restarting while it is unseen
float swirl(float r, float a) {
  float w = 2.6 / pow(r, 1.5), p = time / 14., k = fract(p), j = fract(p + .5);
  return mix(gas(r + floor(p) * 3.7, a + w * k * 14.), gas(r + floor(p + .5) * 5.3 + 40., a + w * j * 14.), abs(2. * k - 1.));
}
vec2 disk(vec3 p, vec3 v) {   // brightness, cover
  float r = length(p.xz), edge = mix(IN, OUT, open);
  float g = smoothstep(.22, .78, swirl(r, atan(p.z, p.x)));
  float body = smoothstep(IN, IN + .35, r) * (1. - smoothstep(edge * .5, edge, r));
  body *= 1. - .96 * smoothstep(.26, .12, abs(r - 4.3)) - .96 * smoothstep(.34, .16, abs(r - 6.1));   // three rings, two clear gaps
  vec3 orbit = normalize(vec3(p.z, 0., -p.x));
  float beam = pow(1. / (1. - .72 / sqrt(r) * dot(orbit, -v)), 3.);
  return vec2(2.5 * pow(IN / r, 1.7) * (.25 + .95 * g) * beam, body * mix(.75 + .25 * g, 1., smoothstep(7., 4.2, r)));
}
// stars sit on the sky, so their light is bent on its way past the hole too
float stars(vec3 v) {
  vec3 id = floor(v * 24.); float k = hash(id + 60.);
  if (k > .2) return 0.;
  vec3 s = normalize((id + .3 + .4 * vec3(hash(id + 71.), hash(id + 83.), hash(id + 97.))) / 24.);
  float px = lens / size.y;
  return smoothstep(1.5 * px, .3 * px, distance(v, s)) * (.15 + 3.4 * k);
}
vec4 sky(vec3 v) { float s = stars(v) * open * (light < .5 ? 1. : .5);
  vec2 p = gl_FragCoord.xy; if (p.x > pane.x && p.y > pane.y && p.x < pane.z && p.y < pane.w) s *= gone;   // none behind the card: its glass smears them over the words
  return vec4(vec3(light < .5 ? s : 0.), s); }
vec4 trace(vec2 at, out float b) {
  vec2 uv = (at - mid) / size.y * lens;
  uv = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * uv;
  vec3 eye = cam * vec3(0., sin(tilt), cos(tilt)), f = -eye / cam, up = vec3(0., cos(tilt), -sin(tilt));
  vec3 v = normalize(f + vec3(uv.x, 0., 0.) + up * uv.y);
  float near = -dot(eye, v), b2 = dot(eye, eye) - near * near, far = 11.;
  b = sqrt(b2);
  if (b > far) return sky(v);
  vec3 p = eye + v * max(0., near - sqrt(far * far - b2)), n = cross(p, v);
  float h2 = dot(n, n), lum = 0., clear = 1., haze = 0., hole = 0.;
  for (int i = 0; i < 200; i++) {
    float r = length(p), ds = clamp(.065 * r, .03, .5);
    if (r < 1.02) { hole = 1.; break; }
    if (r > far + .1 && dot(p, v) > 0.) break;
    vec3 q = p;
    v += -1.5 * h2 * p / pow(r, 5.) * ds; p += v * ds;
    float rr = length(p.xz);
    haze += clear * ds * exp(-abs(p.y) * 5.) * smoothstep(IN - .3, IN + .8, rr) * pow(IN / max(rr, 1.), 3.) * open;
    if (q.y * p.y < 0.) {
      vec2 d = disk(mix(q, p, q.y / (q.y - p.y)), normalize(v));
      lum += clear * d.x * d.y; clear *= 1. - .97 * d.y;
      if (clear < .02) break;
    }
  }
  haze *= smoothstep(9., 4., b);   // gone before the canvas ends
  float glow = 1. - exp(-(lum + haze * .16) * 1.05), dither = (hash(vec3(at, 1.)) - .5) / 255.;
  vec4 back = hole > .5 ? vec4(0.) : sky(normalize(v)) * clear;
  if (light < .5) { float a = max(glow, hole * clear); return vec4(vec3(clamp(glow + dither, 0., a)), a) + back * (1. - a); }
  // on a light page the gas is graphite: it covers rather than glows, and still burns white where it is hottest
  float cover = max(1. - clear, hole), tone = mix(.05, 1., pow(glow, 1.5)) * (1. - hole * clear);
  return vec4(vec3(tone * cover), cover) + back * (1. - cover);
}
void main() {
  float b, skip; frag = trace(gl_FragCoord.xy, b);
  if (b > 2.4 && b < 3.) {   // the ring at the shadow's edge is thinner than a pixel: sample it more finely
    for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .3; frag += trace(gl_FragCoord.xy + .42 * vec2(cos(a), sin(a)), skip); }
    frag /= 7.;
  }
  frag *= fade;
}`

export default function blackhole(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!gl) return
  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
  gl.useProgram(prog)
  const u = Object.fromEntries(['size', 'time', 'open', 'tilt', 'roll', 'light', 'lens', 'cam', 'fade', 'mid', 'pane', 'gone'].map((k) => [k, gl.getUniformLocation(prog, k)]))

  const hero = canvas.closest('.hero'), card = hero?.querySelector('.hero__text')
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, look = { x: 0, y: 0, tx: 0, ty: 0 }
  const ease = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
  const depth = () => { const run = hero ? hero.offsetHeight - canvas.clientHeight : 0; return still || run < 40 ? 0 : Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / run)) }
  let t = 20, last = 0, opened = still ? 1 : 0, raf = 0, seen = true, scale = Math.min(devicePixelRatio, 1.25), slow = 0, fall = depth(), box = { left: 0, right: 0, top: 0, bottom: 0 }
  const draw = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight, wide = W >= 1000, go = ease(0, 0.45, fall), end = W < 768 ? 0.7 : 1   // phones: the dark clears as soon as you are through, the next section is already rising
    const unit = (wide ? Math.min(W * 0.76, 1090) : Math.min(W * 1.16, 760)) / 18.4   // px per horizon radius while it rests beside the card
    if (card && fall < 0.002) {   // where the card rests, in canvas px
      const a = card.getBoundingClientRect(), o = canvas.getBoundingClientRect()
      box = { left: a.left - o.left, right: a.right - o.left, top: a.top - o.top, bottom: a.bottom - o.top }
    }
    const x = wide ? Math.min(W * 0.23, 335) : 0, y = H / 2 - (wide ? Math.min(H * 0.5, (box.top + box.bottom) / 2 + 24) : box.bottom + unit * 6.4)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(u.size, canvas.width, canvas.height)
    gl.uniform2f(u.mid, canvas.width / 2 + x * (1 - go) * scale, canvas.height / 2 + y * (1 - go) * scale)
    gl.uniform1f(u.lens, H / unit / 26 * (1 - go) + 1.05 * go); gl.uniform1f(u.cam, 26 * (1.45 / 26) ** fall)
    gl.uniform4f(u.pane, (box.left - 8) * scale, (H - box.bottom - 8) * scale, (box.right + 8) * scale, (H - box.top + 8) * scale); gl.uniform1f(u.gone, ease(0, 0.3, fall))
    gl.uniform1f(u.time, t); gl.uniform1f(u.open, 1 - (1 - opened) ** 4); gl.uniform1f(u.fade, 1 - ease(end - (end < 1 ? 0.15 : 0.07), end, fall))
    gl.uniform1f(u.tilt, 0.15 + look.y * 0.07 * (1 - go) + 0.16 * ease(0.1, 0.7, fall)); gl.uniform1f(u.roll, (0.2 + look.x * 0.05) * (1 - 0.6 * go))
    gl.uniform1f(u.light, document.documentElement.dataset.theme === 'dark' ? 0 : 1)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    document.documentElement.classList.toggle('is-falling', fall > 0.3 && fall < end - 0.03)
    if (!card) return
    const k = ease(0, 0.3, fall)   // the card is drawn towards the hole and gone before the camera gets there
    card.style.translate = k ? `${x * 1.2 * k}px ${-y * 0.8 * k}px` : ''; card.style.scale = k ? 1 - 0.55 * k : ''
    card.style.opacity = k ? 1 - k : ''; card.style.visibility = k === 1 ? 'hidden' : ''
  }
  const size = () => {
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale)
    if (!w || !h) return
    canvas.width = w; canvas.height = h; draw()
  }
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const gap = now - last; last = now
    if (document.querySelector('.hello:not(.is-out)')) return   // wait behind the greeting
    slow = gap > 24 && gap < 200 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 24 && scale > 0.5) { scale = Math.max(0.5, scale * 0.75); slow = 0; size() }   // weak GPU: fewer pixels, same motion
    const dt = Math.min(0.05, gap / 1000), k = 1 - Math.exp(-dt * 3)
    fall += (depth() - fall) * (1 - Math.exp(-dt * 14))
    t += dt; opened = Math.min(1, opened + dt / 2.4)
    look.x += (look.tx - look.x) * k; look.y += (look.ty - look.y) * k
    draw()
  }
  const run = () => { cancelAnimationFrame(raf); if (seen && !still) { last = performance.now(); raf = requestAnimationFrame(loop) } }
  const aim = (e) => { if (e.pointerType === 'mouse') { look.tx = e.clientX / innerWidth * 2 - 1; look.ty = e.clientY / innerHeight * 2 - 1 } }
  const ro = new ResizeObserver(size), mo = new MutationObserver(draw)
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() })   // no work while it is off screen
  ro.observe(canvas); io.observe(canvas); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  addEventListener('pointermove', aim, { passive: true })
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect(); removeEventListener('pointermove', aim) }
}
