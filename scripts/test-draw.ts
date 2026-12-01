// Handwriting-like test letters, drawn like the teacher's examples (two-stroke y, n with a long first leg,
// capital L, mouse wobble). Run: npx tsx scripts/test-draw.ts
import { read, resample, scores, type Pt } from '../src/write/recognize'

const P = (x: number, y: number): Pt => ({ x, y })
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 16): Pt[] => Array.from({ length: n }, (_, k) => { const a = a0 + ((a1 - a0) * k) / (n - 1); return P(cx + rx * Math.cos(a), cy + ry * Math.sin(a)) })
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5)
/** many points along the polyline, with a little hand wobble */
const ink = (s: Pt[], wob = 0.012) => s.flatMap((p, i) => (i ? Array.from({ length: 6 }, (_, k) => P(s[i - 1].x + ((p.x - s[i - 1].x) * (k + 1)) / 6 + rnd() * wob, s[i - 1].y + ((p.y - s[i - 1].y) * (k + 1)) / 6 + rnd() * wob)) : [p]))

const T: [string, Pt[][]][] = [
  ['y', [[P(0.33, 0.3), ...arc(0.43, 0.42, 0.1, 0.12, Math.PI, Math.PI * 0.4)], [P(0.68, 0.28), P(0.66, 0.5), ...arc(0.5, 0.52, 0.17, 0.12, 0, Math.PI * 0.85)]]],
  ['y', [[P(0.3, 0.3), P(0.5, 0.55)], [P(0.7, 0.3), P(0.35, 0.85)]]],
  ['n', [[P(0.25, 0.3), P(0.27, 0.62)], [P(0.27, 0.5), ...arc(0.4, 0.42, 0.14, 0.1, Math.PI, 2 * Math.PI), P(0.55, 0.62)]]],
  ['n', [[P(0.3, 0.62), P(0.3, 0.4), ...arc(0.45, 0.45, 0.15, 0.08, Math.PI, 2 * Math.PI), P(0.6, 0.62)]]],
  ['l', [[P(0.4, 0.22), P(0.42, 0.62), P(0.65, 0.62)]]],
  ['l', [[P(0.45, 0.22), P(0.5, 0.64)]]],
  ['s', [[...arc(0.48, 0.42, 0.13, 0.08, -0.3, -Math.PI * 1.5 + 0.2, 12), ...arc(0.47, 0.56, 0.13, 0.08, -Math.PI / 2, Math.PI * 0.85, 12)]]],
  ['s', [[P(0.6, 0.38), P(0.42, 0.36), P(0.4, 0.46), P(0.58, 0.5), P(0.58, 0.62), P(0.38, 0.62)]]],
  ['a', [[...arc(0.48, 0.52, 0.13, 0.11, -0.3, 2 * Math.PI - 0.4, 20), P(0.63, 0.66)]]],
  ['e', [[P(0.35, 0.52), P(0.62, 0.5), ...arc(0.48, 0.52, 0.14, 0.1, 0, -Math.PI * 1.7, 18)]]],
  ['r', [[P(0.4, 0.4), P(0.4, 0.64)], [P(0.4, 0.5), ...arc(0.52, 0.48, 0.12, 0.08, Math.PI, Math.PI * 1.8, 8)]]],
  ['m', [[P(0.25, 0.4), P(0.25, 0.64)], [P(0.25, 0.48), ...arc(0.33, 0.46, 0.08, 0.06, Math.PI, 2 * Math.PI, 8), P(0.41, 0.64)], [P(0.41, 0.48), ...arc(0.5, 0.46, 0.09, 0.06, Math.PI, 2 * Math.PI, 8), P(0.59, 0.64)]]],
  ['u', [[P(0.33, 0.38), ...arc(0.45, 0.52, 0.12, 0.12, Math.PI, 0, 10).reverse().reverse().map((p) => P(p.x, 1.04 - p.y)), P(0.57, 0.38)], [P(0.57, 0.38), P(0.58, 0.64)]]],
  ['b', [[P(0.4, 0.22), P(0.4, 0.64)], [P(0.4, 0.5), ...arc(0.5, 0.55, 0.12, 0.1, Math.PI, 3 * Math.PI, 16)]]],
  ['w', [[P(0.25, 0.38), P(0.34, 0.64), P(0.45, 0.42), P(0.55, 0.64), P(0.64, 0.38)]]],
  ['h', [[P(0.35, 0.2), P(0.35, 0.64)], [P(0.35, 0.5), ...arc(0.45, 0.5, 0.1, 0.08, Math.PI, 2 * Math.PI, 8), P(0.55, 0.64)]]],
  ['o', [arc(0.48, 0.5, 0.12, 0.12, 0, 2 * Math.PI, 20)]],
  ['c', [arc(0.5, 0.52, 0.13, 0.12, -0.6, -Math.PI * 1.65, 14)]],
  ['i', [[P(0.5, 0.42), P(0.5, 0.64)], [P(0.5, 0.33)]]],
  ['t', [[P(0.5, 0.25), P(0.5, 0.64)], [P(0.38, 0.4), P(0.62, 0.4)]]],
  ['f', [[...arc(0.55, 0.3, 0.08, 0.08, -0.3, -Math.PI, 8), P(0.47, 0.64)], [P(0.38, 0.44), P(0.6, 0.44)]]],
  ['v', [[P(0.33, 0.4), P(0.47, 0.64), P(0.61, 0.4)]]],
  ['d', [[...arc(0.45, 0.53, 0.12, 0.1, -0.2, 2 * Math.PI - 0.3, 16)], [P(0.58, 0.2), P(0.58, 0.64)]]],
  ['N', [[P(0.3, 0.64), P(0.3, 0.25), P(0.6, 0.64), P(0.6, 0.25)]]],
  ['Y', [[P(0.3, 0.25), P(0.45, 0.45)], [P(0.6, 0.25), P(0.45, 0.45), P(0.45, 0.64)]]],
  ['W', [[P(0.2, 0.25), P(0.32, 0.64), P(0.45, 0.35), P(0.58, 0.64), P(0.7, 0.25)]]],
  ['T', [[P(0.3, 0.25), P(0.7, 0.25)], [P(0.5, 0.25), P(0.5, 0.64)]]],
]
let ok = 0
for (const [ch, strokes] of T) {
  const pts = resample(strokes.map((s) => (s.length === 1 ? s : ink(s))))
  const r = read(pts)
  const good = r.near.includes(ch.toLowerCase())
  if (good) ok++
  console.log(good ? 'ok ' : 'BAD', ch, '| near', r.near.join(''), '|', scores(pts).slice(0, 5).map((x) => `${x.ch}${x.d.toFixed(2)}`).join(' '))
}
console.log(`${ok} / ${T.length} accepted`)
