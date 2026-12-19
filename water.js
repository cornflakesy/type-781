import { bridge, illuminate } from './bridge.js'
import { route, vessel, vesselScale, swell } from './vessel.js'
// The bridge, bank and piers are excluded from the displacement field.
// A photo-space mask lets the same river model work in all three light states.
const top = 540,
  W = 1672,
  H = 941 - top
const mask = document.createElement('canvas')
mask.width = W
mask.height = H
const g = mask.getContext('2d')
g.translate(0, -top)
function shape(...pts) {
  g.beginPath()
  for (const [x, y] of pts) g.lineTo(x, y)
  g.closePath()
  g.fill()
}
shape(
  [0, 625],
  [235, 611],
  [320, 623],
  [450, 646],
  [625, 675],
  [820, 708],
  [1010, 738],
  [1250, 781],
  [1460, 820],
  [1190, 871],
  [880, 941],
  [0, 941],
)
shape(
  [480, 600],
  [805, 589],
  [980, 576],
  [1210, 554],
  [1672, 548],
  [1672, 752],
  [1570, 777],
  [1480, 751],
  [1428, 705],
  [1397, 705],
  [1370, 733],
  [1230, 718],
  [1145, 650],
  [1114, 650],
  [1030, 680],
  [944, 641],
  [895, 627],
  [845, 646],
  [759, 609],
  [709, 598],
  [695, 623],
)
const field = g.getImageData(0, 0, W, H).data
const rows = []
for (let j = 0; j < H; j++) {
  const spans = []
  for (let i = 0; i < W - 2; i++) {
    if (!field[(j * W + i) * 4 + 3]) continue
    const start = i
    while (i < W - 2 && field[(j * W + i) * 4 + 3]) i++
    spans.push([start, i])
  }
  rows.push(spans)
}
const dst = document.createElement('canvas')
dst.width = W
dst.height = H
const view = dst.getContext('2d'),
  raster = view.createImageData(W, H),
  pixels = new Uint32Array(raster.data.buffer)
const sines = Float32Array.from({ length: 4096 }, (_, i) => Math.sin(i * 0.0015339808))
function blend(a, b, q) {
  const rb = (((a & 0xff00ff) * (256 - q) + (b & 0xff00ff) * q) >>> 8) & 0xff00ff
  return rb | ((((a & 0xff00) * (256 - q) + (b & 0xff00) * q) >>> 8) & 0xff00)
}
export function river(g, layer, t, n, w) {
  layer.bridge ??= bridge(layer, n === 2)
  const source = n === 2 ? illuminate(layer, t) : layer.source
  const fixed = layer.bridge.alpha
  pixels.set(source)
  const a = (t * 760) | 0,
    b = (t * 1250) | 0,
    c = (t * 442) | 0
  for (let j = 5; j < H - 5; j++) {
    const depth = 0.48 + j * 0.0052
    const y = j * W,
      p = j * 129,
      r = (j * 377 - a) | 0
    for (const [left, right] of rows[j]) {
      for (let i = left + 5; i < right - 5; i++) {
        if (fixed[4 * (y + i) + 3] > 24) continue
        const small = sines[(r + i * 18) & 4095] + 0.62 * sines[(j * 613 + i * 83 + b) & 4095]
        const swell = sines[(p + i * 32 + c) & 4095] + sines[(j * 63 - i * 9 - a) & 4095]
        const current = sines[(i * 8 + j * 56 - ((t * 835) | 0)) & 4095]
        const fine =
          sines[(j * 1287 + i * 134 + b) & 4095] + 0.65 * sines[(j * 1723 - i * 48 - c) & 4095]
        const u = (0.38 * small + 0.36 * swell + 0.36 * current + 0.41 * fine) * depth
        const v = 0.54 * (sines[(j * 259 - i * 16 + a) & 4095] + 0.5 * swell + 0.33 * fine) * depth
        // Interpolate the subpixel vertical offset so that reflections
        // move continuously rather than stepping a pixel per frame.
        const dx = Math.max(-4, Math.min(3.99, u)),
          x = Math.floor(dx),
          tx = ((dx - x) * 256) | 0
        const dy = Math.floor(v),
          frac = ((v - dy) * 256) | 0
        const pos = y + i + x + W * dy,
          l0 = source[pos],
          l1 = source[pos + W],
          r0 = source[pos + 1],
          r1 = source[pos + W + 1],
          a0 = blend(l0, r0, tx),
          b0 = blend(l1, r1, tx)
        const rb = (((a0 & 0xff00ff) * (256 - frac) + (b0 & 0xff00ff) * frac) >>> 8) & 0xff00ff
        const green = (((a0 & 0xff00) * (256 - frac) + (b0 & 0xff00) * frac) >>> 8) & 0xff00
        // Small wave slopes change the specular response as they pass.
        const bright =
          ((small * 0.57 + swell * 0.44 + 0.8 * current + 0.56 * fine) * Math.min(2, depth)) | 0
        pixels[y + i] =
          0xff000000 |
          Math.min(255, Math.max(0, (rb & 255) + bright)) |
          (Math.min(255, Math.max(0, (green >>> 8) + bright)) << 8) |
          (Math.min(255, Math.max(0, (rb >>> 16) + bright)) << 16)
      }
    }
  }

  wake(t, n, w, source, layer.bridge.alpha)
  view.putImageData(raster, 0, 0)
  g.drawImage(dst, 0, top)
}

// Advect each patch from the stern's previous position. Change the sampling
// slope across the wave front, including where it intersects reflected lights.
const patch = new Uint32Array(384 * 112)
const { sin, cos, exp, abs, min, max, floor } = Math
function wake(t, n, w, source, alpha) {
  const { x, y, f } = route(t),
    scale = vesselScale(f, w)
  const origin = x + 8.4 * scale,
    x0 = max(0, floor(origin) - 4),
    x1 = min(W - 1, x0 + 368)
  const y0 = max(0, floor(y) - top - 71)
  if (x0 >= x1 || origin < -345) return
  for (let r = 0; r < 112; r++) {
    let off = (y0 + r) * W + x0
    patch.set(pixels.subarray(off, off + x1 - x0 + 1), r * 384)
  }
  let age = 0
  for (let i = x0; i < x1; i++) {
    const d = i - origin
    if (d < 0) continue
    // Invert the route including the river current to recover time of passage.
    let past = route(t - age)
    age +=
      (i - past.x - 8.4 * vesselScale(past.f, w) - 1.55 * age) /
      (9.4 / (1 - 0.21 * (((t - age) / 179 + 0.17) % 1)) ** 2 + 1.55)
    if (age >= 21 || past.x < x - 3) break
    age = max(0, age)
    past = route(t - age)
    const mid = past.y + 1.2 + 0.19 * age + 0.59 * swell(i, past.y, t) - top
    const strength = (1 - age / 21) ** 1.65 * min(1, d / 4)
    const edge = 1.4 + 1.42 * age,
      spread = 2 + 0.32 * age
    const sx = i * 0.124 - t * 1.74 + 0.41 * sin(i * 0.21 - t * 1.95)
    for (let j = max(y0 + 4, floor(mid - edge - 8)); j < min(y0 + 108, mid + edge + 8); j++) {
      if (alpha[(j * W + i) * 4 + 3] > 100) {
        pixels[j * W + i] = source[j * W + i]
        continue
      }
      let z = j - mid
      const chop = sin(0.8 * i - j * 2.76 + t * 3.2) + 0.7 * sin(i * 0.177 + 2.9 * j - 1.73 * t)
      const turbulence =
        0.85 * sin(i * 0.51 + j * 1.32 - t * 3.36 + chop) +
        0.58 * cos(i * 0.23 - j * 0.73 + t * 2.95) +
        0.39 * chop
      const radius = abs(z) + 0.5 * turbulence
      const delta = radius - edge
      // Divergent waves travel away from the centre and transverse crests
      // run along it. Their phases advance independently of the ferry.
      const envelope = exp((-delta * delta) / (9 + age * 1.6))
      const wave =
        envelope *
        (0.81 * sin(1.72 * delta + sx * 0.64) + 0.52 * cos(2.45 * radius + 0.32 * i - 3.46 * t))
      const wash = exp((-radius * radius) / (spread * spread) - age * 0.145)
      const cross = cos(0.45 * i - 2.21 * t + z * z * 0.14 + 0.45 * turbulence)
      const slope = (wave + wash * (0.84 * cross + 0.65 * turbulence)) * strength
      const pos = (j - y0) * 384 + i - x0
      const offset = min(2.9, max(-2.9, 1.55 * slope)),
        dy = floor(offset),
        frac = offset - dy
      const a = patch[pos + dy * 384],
        b = patch[pos + (dy + 1) * 384]
      const foam = max(0, turbulence + 0.4 * cross - 0.27) * wash
      const glint = 0.5 + 0.5 * sin(0.23 * i + 0.7 * j - t * 2.4 + 0.51 * chop)
      const lum =
        (n === 2 ? 12 : 22) * slope +
        (n === 2 ? 33 : 56) * strength * (foam + max(0, wave) * glint * 0.78)
      const r = (a & 255) * (1 - frac) + (b & 255) * frac + lum
      const g = ((a >> 8) & 255) * (1 - frac) + ((b >> 8) & 255) * frac + lum
      const blue =
        ((a >> 16) & 255) * (1 - frac) + ((b >> 16) & 255) * frac + lum * (n === 2 ? 1.1 : 0.92)
      pixels[j * W + i] =
        0xff000000 |
        min(255, max(0, r)) |
        (min(255, max(0, g)) << 8) |
        (min(255, max(0, blue)) << 16)
    }
  }
}

const occlusion = document.createElement('canvas')
occlusion.width = 480
occlusion.height = 158
const cover = occlusion.getContext('2d')
export function ferry(g, layer, t, n, w) {
  const { x, y } = route(t)
  vessel(g, t, n, w)
  if (x > 1160 || x < 235) return
  const left = floor(x) - 54,
    low = floor(y) - top - 81
  cover.globalCompositeOperation = 'copy'
  cover.drawImage(dst, -left, -low)
  cover.globalCompositeOperation = 'destination-in'
  cover.drawImage(layer.bridge.map, -left, -low)
  // The ferry reaches the viewer side of the span before passing the near pier.
  if (x < 780) cover.clearRect(706 - left, 674 - low - top, 54, 36)
  g.drawImage(occlusion, left, low + top)
}
