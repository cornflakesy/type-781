// Survey points in panorama coordinates: pylon centre, tip, roadway, soffit, foot.
const points = [
  [
    [378, 574, 602, 608, 621],
    [474, 584, 616, 622, 638],
    [592, 601, 634, 642, 660],
    [733, 620, 655, 665, 688],
    [908, 643, 682, 696, 722],
    [1132, 677, 718, 735, 765],
    [1415, 716, 762, 782, 819],
  ],
  [
    [380, 566, 604, 613, 631],
    [474, 578, 621, 630, 649],
    [592, 594, 639, 650, 668],
    [734, 612, 661, 675, 695],
    [911, 633, 688, 704, 725],
    [1133, 662, 724, 742, 766],
    [1417, 700, 771, 790, 820],
  ],
]
const palette = [
  [1, 0, 0],
  [0.78, 0.12, 1],
  [0.08, 0.48, 1.12],
  [0.06, 0.92, 0.8],
  [1, 0.55, 0.09],
]
const clamp = (a) => Math.min(1, Math.max(0, a))
const W = 1672,
  top = 540
function sample(list, x, k) {
  let a = 0
  while (a < list.length - 2 && x > list[a + 1][0]) a++
  const p = list[a],
    q = list[a + 1]
  return p[k] + ((x - p[0]) * (q[k] - p[k])) / (q[0] - p[0])
}
export function bridge(layer, night) {
  const list = points[+night],
    map = document.createElement('canvas')
  map.width = W
  map.height = 401
  const ctx = map.getContext('2d'),
    mask = ctx.createImageData(W, 401)
  const idx = [],
    intensity = []
  const src = layer.source
  for (let x = 299; x < 1570; x++) {
    const road = sample(list, x, 2),
      bottom = sample(list, x, 3)
    const [p, tip, , , foot] = list.reduce((a, b) =>
      Math.abs(a[0] - x) < Math.abs(b[0] - x) ? a : b,
    )
    const dist = Math.abs(p - x)
    const start = Math.max(top, Math.floor(Math.min(road - 26, tip - 8 + dist * 0.29)))
    for (let y = start; y < 941; y++) {
      const i = x + (y - top) * W,
        c = src[i],
        r = c & 255,
        g = (c >> 8) & 255,
        b = (c >> 16) & 255
      let alpha = clamp(y - road + 2) * clamp(bottom - y + 1)
      if (y >= tip - 4 && y < foot && dist < (y > bottom ? 14 : 9)) alpha = 1
      if (y < road) {
        if (night) {
          // Strongly coloured stays and the separate line of white streetlights.
          alpha = Math.max(
            alpha,
            clamp((Math.max(r, g) - b + 4) / 34),
            clamp((Math.max(r, g) - 59) / 48),
          )
        } else {
          const diff = Math.abs((src[i + W * 2] & 255) + (src[i - W * 2] & 255) - 2 * r)
          alpha = Math.max(alpha, clamp((diff - 8) / 68))
        }
      }
      if (alpha > 0) mask.data[i * 4 + 3] = 255 * alpha
      if (!night || (y > bottom && dist > 42) || (x > 1370 && y > 853)) continue
      // Extract red emission, retaining warm white bulbs and the neutral base.
      const energy =
        Math.max(0, r - Math.max(g * 0.76, b * 0.97)) *
        clamp((r - g - 3) / 30) *
        clamp((r - b - 1) / 28)
      if (energy > 0) {
        idx.push(i)
        intensity.push(energy)
      }
    }
  }
  ctx.putImageData(mask, 0, 0)
  return {
    map,
    alpha: mask.data,
    idx: Uint32Array.from(idx),
    energy: Float32Array.from(intensity),
    lit: src.slice(),
  }
}
// Re-light the source before refraction so every crest picks up the current hue.
export function illuminate(layer, t) {
  const { idx, energy, lit } = layer.bridge
  const phase = (t / 6.4) % palette.length,
    k = Math.floor(phase),
    u = clamp((phase - k - 0.32) / 0.68)
  const mix = u * u * (3 - 2 * u),
    col = palette[k].map((v, i) => v + (palette[(k + 1) % palette.length][i] - v) * mix)
  const [red, green, blue] = col
  for (let j = 0; j < idx.length; j++) {
    const i = idx[j],
      c = layer.source[i],
      a = energy[j]
    const r = (c & 255) + a * (red - 1)
    const g = Math.min(255, ((c >> 8) & 255) + a * green),
      b = Math.min(255, ((c >> 16) & 255) + a * blue)
    lit[i] = 0xff000000 | (b << 16) | (g << 8) | r
  }
  return lit
}
