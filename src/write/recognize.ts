/**
 * Handwritten letter recognition on the device ($P point-cloud recognizer, Vatavu, Anthony & Wobbrock 2012).
 * Templates come from tools/make_letters.py. Nothing leaves the device.
 *
 * The game always knows which word the child should write, so we do not need a perfect reader:
 * `fits(letter)` asks "could this drawing be that letter?" and is generous, `best()` says what it most
 * looks like (used only to explain a mistake).
 */
import raw from './letters.json'
import { HAND } from './hand'

export type Pt = { x: number; y: number }
type Cloud = Pt[]
const N = 40

function normalize(pts: Pt[]): Cloud {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const p of pts) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x)
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y)
  }
  const s = Math.max(maxX - minX, maxY - minY) || 1
  const sc = pts.map((p) => ({ x: (p.x - minX) / s, y: (p.y - minY) / s }))
  const cx = sc.reduce((a, p) => a + p.x, 0) / sc.length
  const cy = sc.reduce((a, p) => a + p.y, 0) / sc.length
  return sc.map((p) => ({ x: p.x - cx, y: p.y - cy }))
}

/** strokes -> N points spread evenly along the pen path */
export function resample(strokes: Pt[][]): Pt[] {
  const segs = strokes.filter((s) => s.length > 0)
  let total = 0
  for (const s of segs) for (let i = 1; i < s.length; i++) total += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y)
  // dots (a tap for the i) count a little, so they are not lost
  const dots = segs.filter((s) => s.length < 3).length
  const I = (total + dots * 4) / (N - 1) || 1
  const out: Pt[] = []
  for (const s of segs) {
    if (s.length < 3) {
      out.push({ ...s[0] })
      continue
    }
    let D = 0
    out.push({ ...s[0] })
    let prev = s[0]
    for (let i = 1; i < s.length; i++) {
      let cur = s[i]
      let d = Math.hypot(cur.x - prev.x, cur.y - prev.y)
      while (D + d >= I && d > 0) {
        const t = (I - D) / d
        const q = { x: prev.x + t * (cur.x - prev.x), y: prev.y + t * (cur.y - prev.y) }
        out.push(q)
        prev = q
        d = Math.hypot(cur.x - prev.x, cur.y - prev.y)
        D = 0
      }
      D += d
      prev = cur
      cur = s[i]
    }
  }
  while (out.length < N) out.push({ ...out[out.length - 1] })
  // keep N, evenly picked
  return Array.from({ length: N }, (_, k) => out[Math.floor((k * out.length) / N)])
}

function cloudDistance(a: Cloud, b: Cloud, start: number) {
  const n = a.length
  const used = new Array(n).fill(false)
  let sum = 0
  let i = start
  do {
    let best = Infinity, idx = 0
    for (let j = 0; j < n; j++) {
      if (used[j]) continue
      const dx = a[i].x - b[j].x, dy = a[i].y - b[j].y
      const d = dx * dx + dy * dy
      if (d < best) { best = d; idx = j }
    }
    used[idx] = true
    const w = 1 - ((i - start + n) % n) / n
    sum += w * Math.sqrt(best)
    i = (i + 1) % n
  } while (i !== start)
  return sum
}
function match(a: Cloud, b: Cloud) {
  const step = Math.floor(Math.sqrt(a.length))
  let min = Infinity
  for (let i = 0; i < a.length; i += step) min = Math.min(min, cloudDistance(a, b, i), cloudDistance(b, a, i))
  return min
}

const TEMPLATES: Record<string, Cloud[]> = Object.fromEntries(
  Object.entries(raw as Record<string, number[][][]>).map(([ch, list]) => [ch, list.map((c) => normalize(c.map(([x, y]) => ({ x, y }))))]),
)
// children's handwriting shapes (hand.ts) on top of the font shapes
for (const [ch, list] of Object.entries(HAND)) for (const strokes of list) TEMPLATES[ch].push(normalize(resample(strokes)))

/** distance of the drawing to every letter (smaller = more alike), best first */
export function scores(points: Pt[], only?: string[]): { ch: string; d: number }[] {
  const c = normalize(points)
  return Object.entries(TEMPLATES)
    .filter(([ch]) => !only || only.includes(ch))
    .map(([ch, list]) => ({ ch, d: Math.min(...list.map((t) => match(c, t))) }))
    .sort((a, b) => a.d - b.d)
}

export interface Reading {
  best: string
  /** letters the drawing could reasonably be, best first */
  near: string[]
}
/**
 * Generous on purpose: the child knows the word, so a letter "fits" when it is among the 5 closest
 * letters and not much further away than the best guess. Capitals count as the same letter.
 */
export const RATIO = 1.5
export const TOP = 5
export const nearOf = (s: { ch: string; d: number }[]) => s.slice(0, TOP).filter((x) => x.d <= s[0].d * RATIO).map((x) => x.ch)
export function read(points: Pt[]): Reading {
  const s = scores(points)
  return { best: s[0].ch, near: nearOf(s) }
}
export const fits = (r: Reading, ch: string) => r.near.includes(ch.toLowerCase())
export { TEMPLATES as _templates, normalize as _normalize }
