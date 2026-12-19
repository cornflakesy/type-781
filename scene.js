import { wind } from './clouds.js'
import { river, ferry } from './water.js'
import { jet } from './aircraft.js'
import { Vector2, MathUtils } from 'three'
const { smoothstep, lerp } = MathUtils
function surface(w, h) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return el.getContext('2d')
}
// Keep each light source in place while a feathered cloud layer travels behind it.
function layers(photo, n) {
  const w = photo.width,
    h = photo.height
  const base = surface(w, h),
    sky = surface(w, Math.floor(0.47 * h))
  base.drawImage(photo, 0, 0)
  sky.drawImage(photo, 0, 0)
  const fade = sky.createLinearGradient(0, 0, 0, h * 0.47)
  fade.addColorStop(0, 'white')
  fade.addColorStop(0.84, 'white')
  fade.addColorStop(1, 'transparent')
  sky.globalCompositeOperation = 'destination-in'
  sky.fillStyle = fade
  sky.fillRect(0, 0, w, h)
  function mask(g, x, y, r, s) {
    const m = g.createRadialGradient(x, y, 0, x, y, r)
    m.addColorStop(0, 'white')
    m.addColorStop(s, 'white')
    m.addColorStop(1, 'transparent')
    g.fillStyle = m
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  if (n > 0) {
    sky.globalCompositeOperation = 'destination-out'
    mask(sky, (n === 2 ? 0.813 : 0.805) * w, (n === 2 ? 0.226 : 0.437) * h, n === 2 ? 62 : 47, 0.48)
  }
  // Replace only the old vessel and wake with neighbouring rippled water.
  const water = surface(254, 48)
  water.drawImage(photo, 1300, 566, 254, 48, 0, 0, 254, 48)
  water.globalCompositeOperation = 'destination-in'
  water.scale(1, 0.18)
  mask(water, 127, 127, 126, 0.78)
  base.drawImage(water.canvas, 1300, 604)
  const tail = surface(258, 44)
  tail.drawImage(photo, 1404, 558, 258, 44, 0, 0, 258, 44)
  tail.globalCompositeOperation = 'destination-in'
  tail.scale(1, 0.17)
  mask(tail, 129, 129, 128, 0.8)
  base.drawImage(tail.canvas, 1404, 593)
  const source = new Uint32Array(base.getImageData(0, 540, 1672, 401).data.buffer)
  const haze = surface(12, 2)
  haze.drawImage(photo, 0, 0, w, 26, 0, 0, 12, 1)
  haze.drawImage(photo, 0, h - 22, w, 22, 0, 1, 12, 1)
  const glow = surface(190, 190),
    cx = n === 2 ? 1360 : 1346,
    cy = n === 2 ? 213 : 411
  glow.drawImage(photo, cx - 95, cy - 95, 190, 190, 0, 0, 190, 190)
  glow.globalCompositeOperation = 'destination-in'
  mask(glow, 95, 95, 94, 0.33)
  return {
    source,
    base: base.canvas,
    sky: sky.canvas,

    haze: haze.canvas,
    glow: glow.canvas,
    cx,
    cy,
  }
}
const flock = [
  [0, 0, 1],
  [-0.022, -0.015, 0.71],
  [-0.037, 0.017, 0.9],
  [-0.056, -0.002, 0.75],
  [-0.074, 0.025, 0.65],
  [-0.096, 0.006, 0.64],
  [-0.12, 0.04, 0.53],
]
function birds(ctx, t, w, h, alpha) {
  if (alpha <= 0.01) return
  ctx.fillStyle = 'rgba(20,26,35,' + alpha * 0.84 + ')'
  flock.forEach(([dx, dy, size], i) => {
    const x = ((t * 0.029 + 0.86) % 1.44) - 0.21 + dx + 0.007 * Math.sin(t * 0.55 + i)
    if (x < -0.05 || x > 1.05) return
    const y =
      (w / h < 1 ? 0.515 : 0.35) +
      dy +
      0.026 * Math.sin(5 * x + t * 0.15) +
      0.009 * Math.sin(t * 0.9 + i)
    const r = Math.max(5, Math.min(11, w * 0.007)) * size
    const flap = Math.sin(t * (7 + i * 0.19) + i * 4) * Math.max(0.15, Math.sin(t * 1.5 + i))
    ctx.save()
    ctx.translate(x * w, y * h)
    ctx.rotate(0.22 * Math.cos(t * 0.9 + i))
    ctx.scale(r, r)
    ctx.beginPath()
    ctx.moveTo(-1, -flap * 0.56)
    ctx.quadraticCurveTo(-0.46, -0.36 - flap * 0.28, 0, 0)
    ctx.quadraticCurveTo(0.45, -0.36 - flap * 0.28, 1, -flap * 0.56)
    ctx.quadraticCurveTo(0.45, -0.15 - flap * 0.25, 0, 0.2)
    ctx.quadraticCurveTo(-0.45, -0.15 - flap * 0.25, -1, -flap * 0.56)
    ctx.fill()
    ctx.restore()
  })
}

let seed = 781
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const stars = Array.from({ length: 138 }, () => [
  rand(),
  rand() * 0.45,
  0.35 + rand() * 0.8,
  rand() * 8,
])
function nightSky(g, t, w, h) {
  g.save()
  for (const [x, y, phase] of [
    [0.065, 0.305, 1.6],
    [0.234, 0.194, 4.6],
    [0.857, 0.365, 2.4],
    [0.699, 0.09, 3.65],
    [0.94, 0.179, 0.18],
    [0.147, 0.39, 5.6],
    [0.573, 0.145, 6.2],
    [0.74, 0.31, 1.05],
  ]) {
    const shimmer = Math.pow(0.5 + 0.5 * Math.cos(phase + t * (1.03 + 0.083 * phase)), 10)
    const rad = (0.84 + shimmer * 0.82) * (w < 640 ? 0.83 : 1)
    const cx = x * w,
      cy = y * h
    const halo = g.createRadialGradient(cx, cy, 0, cx, cy, rad * 3.25)
    halo.addColorStop(0, 'rgba(230,242,255,' + (0.15 + shimmer * 0.36) + ')')
    halo.addColorStop(1, 'rgba(184,217,255,0)')
    g.fillStyle = halo
    g.fillRect(cx - rad * 3.25, cy - rad * 3.25, rad * 10, rad * 10)
    g.fillStyle = 'rgba(255,253,242,' + (0.48 + shimmer * 0.52) + ')'
    g.beginPath()
    g.arc(cx, cy, rad, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()
  for (const [x, y, r, s] of stars) {
    g.fillStyle = 'rgba(238,244,255,' + (0.5 + 0.3 * Math.sin(s + t * (0.55 + s * 0.09))) + ')'
    g.beginPath()
    g.arc(w * x, h * y, r * (w < 700 ? 0.66 : 1), 0, Math.PI * 2)
    g.fill()
  }
}
function paint(g, layer, n, t, w, h, mouse, flight) {
  const { base, sky, haze } = layer
  const W = w * 1.085,
    H = Math.max(0.33 * h, Math.min(h * 1.1, W / 1.777))
  const X = (w - W) / 2 + mouse.x * w * 0.006,
    Y = (h - H) * lerp(0.67, 0.54, smoothstep(w / h, 0.65, 1.62)) + mouse.y * h * 0.005
  // Sample the horizon palette to extend the frame on portrait screens.
  g.fillStyle = '#111926'
  g.fillRect(0, 0, w, h)
  if (Y > 0) {
    g.drawImage(haze, 0, 0, 12, 1, X, 0, W, Y + 3)
    g.drawImage(haze, 0, 1, 12, 1, X, Y + H - 2, W, h)
  }
  g.drawImage(base, X, Y, W, H)
  g.save()
  g.translate(X, Y)
  g.scale(W / base.width, H / base.height)
  wind(g, layer, n, t)
  if (n > 0) {
    g.globalAlpha = 0.97 + 0.03 * Math.sin(t * 0.39)
    g.drawImage(layer.glow, layer.cx - 95, layer.cy - 95)
    g.globalAlpha = 1
  }
  river(g, layer, t, n, w)
  ferry(g, layer, t, n, w)
  g.restore()
  if (Y > 0) {
    const grad = g.createLinearGradient(0, 0, 0, h)
    const a = Y / h,
      b = Math.min(0.999, (Y + H) / h)
    const color = n === 2 ? '8,17,34' : n === 1 ? '35,48,67' : '60,72,115'
    grad.addColorStop(0, 'rgba(' + color + ',.94)')
    grad.addColorStop(a, 'rgba(' + color + ',1)')
    grad.addColorStop(a + (0.17 * H) / h, 'rgba(' + color + ',0)')
    grad.addColorStop(b - (0.12 * H) / h, '#0c152300')
    grad.addColorStop(b, '#0c1523')
    grad.addColorStop(1, '#0c1523')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
  }
  if (n !== 2) birds(g, t, w, h, 1)
  else {
    nightSky(g, flight, w, h)
    jet(g, flight, w, h)
  }
}
export function renderScene(host, shots) {
  const hero = host.closest('.hero'),
    g = surface(1, 1),
    buffer = surface(1, 1)
  const mouse = new Vector2(),
    target = new Vector2()
  let w,
    h,
    last = 0,
    t = 0,
    flight = 0,
    phase = 1,
    old = 1,
    current = 1,
    desired = 1,
    raf,
    paused = false,
    visible = true,
    dirty = true,
    disposed = false
  let images
  function resize() {
    w = host.clientWidth
    h = host.clientHeight
    const dpr = Math.min(1.8, devicePixelRatio, 1920 / Math.max(w, h))
    for (const c of [g, buffer]) {
      c.canvas.width = w * dpr
      c.canvas.height = h * dpr
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    dirty = true
  }
  function frame(now) {
    if (disposed) return
    raf = requestAnimationFrame(frame)
    if (!visible || (!dirty && paused) || now - last < 32) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!paused) {
      t += dt
      flight += dt
      mouse.lerp(target, 0.08)
    }
    if (desired !== current) {
      old = phase < 0.5 ? old : current
      current = desired
      phase = 0
      if (current === 2) flight = 0
    }
    phase = paused ? 1 : Math.min(1, phase + dt / 1.32)
    if (phase < 1) {
      paint(g, images[old], old, t, w, h, mouse, flight)
      paint(buffer, images[current], current, t, w, h, mouse, flight)
      g.globalAlpha = smoothstep(phase, 0, 1)
      g.drawImage(buffer.canvas, 0, 0, w, h)
      g.globalAlpha = 1
    } else paint(g, images[current], current, t, w, h, mouse, flight)
    dirty = false
  }
  function move(e) {
    let box = hero.getBoundingClientRect()
    target.set(1 - (2 * (e.clientX - box.left)) / w, 1 - (2 * (e.clientY - box.top)) / h)
  }
  function leave() {
    target.set(0, 0)
  }
  const ro = new ResizeObserver(resize),
    io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
  resize()
  ro.observe(host)
  io.observe(host)
  hero.addEventListener('pointermove', move)
  hero.addEventListener('pointerleave', leave)
  Promise.all(
    shots.map(async (src, i) => {
      const im = new Image()
      im.src = src
      await im.decode()
      return layers(im, i)
    }),
  )
    .then((data) => {
      if (disposed) return
      images = data
      host.append(g.canvas)
      requestAnimationFrame(() => window.dispatchEvent(new Event('scene-ready')))
      current = desired
      raf = requestAnimationFrame(frame)
    })
    .catch(() => {
      /* CSS retains the selected scene if canvas decoding fails. */
    })
  return {
    set(index, stop) {
      desired = index
      paused = stop
      dirty = true
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      g.canvas.remove()
    },
  }
}
