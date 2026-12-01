// Read hand-drawn-like strokes (simple polylines, like a child's print letters).
import { read, resample, scores, type Pt } from '../src/write/recognize'
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 14): Pt[] => Array.from({ length: n }, (_, k) => { const a = a0 + ((a1 - a0) * k) / (n - 1); return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) } })
const P = (x: number, y: number): Pt => ({ x, y })
const dense = (s: Pt[]) => s.flatMap((p, i) => (i ? Array.from({ length: 5 }, (_, k) => P(s[i - 1].x + ((p.x - s[i - 1].x) * (k + 1)) / 5, s[i - 1].y + ((p.y - s[i - 1].y) * (k + 1)) / 5)) : [p]))
const L: Record<string, Pt[][]> = {
  n: [[P(0.3, 0.45), P(0.3, 0.8)], [P(0.3, 0.55), ...arc(0.48, 0.6, 0.17, Math.PI, 2 * Math.PI), P(0.65, 0.8)]],
  a: [arc(0.48, 0.63, 0.17, -0.3, 2 * Math.PI - 0.3, 20), [P(0.66, 0.45), P(0.66, 0.8)]],
  a2: [[...arc(0.48, 0.63, 0.17, -0.2, 2 * Math.PI - 0.2, 20), P(0.66, 0.8)]],
  m: [[P(0.2, 0.45), P(0.2, 0.8)], [P(0.2, 0.55), ...arc(0.33, 0.58, 0.13, Math.PI, 2 * Math.PI), P(0.46, 0.8)], [P(0.46, 0.58), ...arc(0.59, 0.58, 0.13, Math.PI, 2 * Math.PI), P(0.72, 0.8)]],
  e: [[P(0.3, 0.62), P(0.68, 0.62), ...arc(0.49, 0.62, 0.19, 0, -Math.PI * 1.6, 20)]],
  t: [[P(0.5, 0.25), P(0.5, 0.8)], [P(0.32, 0.45), P(0.68, 0.45)]],
  l: [[P(0.5, 0.2), P(0.5, 0.8)]],
  b: [[P(0.35, 0.2), P(0.35, 0.8)], arc(0.5, 0.64, 0.16, Math.PI, 3 * Math.PI, 20)],
  o: [arc(0.5, 0.63, 0.17, 0, 2 * Math.PI, 22)],
  u: [[P(0.32, 0.45), ...arc(0.49, 0.62, 0.17, Math.PI, 0).reverse().slice(0, 0), P(0.32, 0.65), ...arc(0.49, 0.65, 0.17, Math.PI, 0, 12).reverse().map((p) => P(p.x, 1.3 - p.y)), P(0.66, 0.45)], [P(0.66, 0.45), P(0.66, 0.8)]],
}
for (const [ch, strokes] of Object.entries(L)) {
  const r = read(resample(strokes.map(dense)))
  const s = scores(resample(strokes.map(dense))).slice(0, 4).map((x) => `${x.ch}${x.d.toFixed(2)}`).join(' ')
  console.log(ch.padEnd(3), 'best', r.best, 'near', r.near.join(''), '|', s)
}
