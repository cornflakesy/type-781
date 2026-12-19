// Soft-edged water vapour field. Different wavelengths drift at different
// velocities. The tile wraps longitudinally, so the wind never reverses.
let seed = 318177
function random() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}
function texture() {
  const canvas = document.createElement('canvas')
  const W = 1536,
    H = 320
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d'),
    img = ctx.createImageData(W, H)
  const noise = Float32Array.from({ length: 65536 }, random)
  const fade = (n) => n * n * (3 - 2 * n)
  function cell(x, y, mask) {
    const i = Math.floor(x),
      j = Math.floor(y),
      a = fade(x - i),
      b = fade(y - j)
    const start = (j & 255) << 8,
      end = ((j + 1) & 255) << 8
    const l = i & mask,
      r = (i + 1) & mask
    return (
      ((1 - a) * noise[start + l] + a * noise[start + r]) * (1 - b) +
      b * ((1 - a) * noise[end + l] + a * noise[end + r])
    )
  }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let u = x / W,
        v = y / H + 0.07 * Math.sin(x * 0.00409) + 0.13 * cell((8 * x) / W, (3 * y) / H, 7)
      let d = 0,
        amp = 0.5
      for (let octave = 0; octave < 6; octave++) {
        const size = 8 << octave
        d += amp * cell(u * size, v * size * 0.96, size - 1)
        amp *= 0.56
      }
      const a = Math.max(0, Math.min(1, (d - 0.44) * 3.1))
      const idx = (y * W + x) * 4
      img.data[idx] = 226
      img.data[idx + 1] = 232
      img.data[idx + 2] = 248
      img.data[idx + 3] = Math.round(248 * a * a * Math.sin((Math.PI * y) / H) ** 1.45)
    }
  ctx.putImageData(img, 0, 0)
  return canvas
}
let cloud
export function wind(g, layer, n, t) {
  const { sky, base } = layer
  const w = base.width,
    h = sky.height
  // Crossfade two advection phases at each altitude. The distant layer
  // has less angular speed than the cirrus at the top of the frame.
  g.save()
  const z = t / 24
  for (let j = 0; j < h; j += 4) {
    const s = j / h,
      v = (1 - s) ** 1.5
    const a = (z + 0.11 * s) % 1,
      b = (a + 0.5) % 1
    const travel = 90 * v + 18
    const w1 = 0.5 - 0.5 * Math.cos(a * 2 * Math.PI)
    const u = 1.8 * Math.sin(j * 0.013 + t * 0.27) + 0.8 * Math.sin(j * 0.051 - t * 0.38)
    const warp = 1.8 * Math.sin(0.017 * j - 0.19 * t) * v
    const x1 = (a - 0.5) * travel + u,
      x2 = (b - 0.5) * travel + u
    g.drawImage(sky, 0, j, w, 4, x1, j + warp, w, 4.45)
    g.globalAlpha = 1 - w1
    g.drawImage(sky, 0, j, w, 4, x2, j + warp, w, 4.45)
    g.globalAlpha = 1
  }
  cloud ??= texture()
  for (let j = 0; j < 2; j++) {
    const extent = j === 0 ? 2160 : 1430
    const origin = (t * (j === 0 ? 8.2 : 3.35) + j * 673) % extent
    g.globalAlpha = j === 0 ? (n === 2 ? 0.085 : 0.105) : n === 2 ? 0.18 : 0.1
    g.globalCompositeOperation = j ? 'multiply' : 'screen'
    for (let i = origin - extent; i < w; i += extent)
      g.drawImage(cloud, i, j ? 65 : -50, extent, j ? 350 : 415)
  }
  g.restore()
}
