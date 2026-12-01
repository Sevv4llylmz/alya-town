/**
 * Extra templates drawn the way children write (not like a font): two-stroke y, u with a stick,
 * one-stroke s, n and r, capital L. They make the reader friendlier to real handwriting.
 */
import type { Pt } from './recognize'

const P = (x: number, y: number): Pt => ({ x, y })
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 14): Pt[] =>
  Array.from({ length: n }, (_, k) => {
    const a = a0 + ((a1 - a0) * k) / (n - 1)
    return P(cx + rx * Math.cos(a), cy + ry * Math.sin(a))
  })
const line = (a: Pt, b: Pt, n = 8) => Array.from({ length: n }, (_, k) => P(a.x + ((b.x - a.x) * k) / (n - 1), a.y + ((b.y - a.y) * k) / (n - 1)))
const u = (x0: number, x1: number, top: number, bot: number) => [...line(P(x0, top), P(x0, bot - (x1 - x0) / 2)), ...arc((x0 + x1) / 2, bot - (x1 - x0) / 2, (x1 - x0) / 2, (x1 - x0) / 2, Math.PI, 0).map((p) => P(p.x, 2 * (bot - (x1 - x0) / 2) - p.y)), ...line(P(x1, bot - (x1 - x0) / 2), P(x1, top))]

export const HAND: Record<string, Pt[][][]> = {
  y: [
    // left half of a u, then the right stick going down and curling to the left
    [[...arc(0.42, 0.42, 0.1, 0.12, Math.PI, Math.PI * 0.35)], [P(0.62, 0.3), P(0.6, 0.55), ...arc(0.45, 0.58, 0.16, 0.12, 0, Math.PI * 0.85)]],
    [u(0.3, 0.6, 0.3, 0.55), [...line(P(0.6, 0.3), P(0.6, 0.62)), ...arc(0.47, 0.62, 0.13, 0.1, 0, Math.PI * 0.9)]],
    [[...u(0.3, 0.6, 0.3, 0.55), ...line(P(0.6, 0.55), P(0.6, 0.75)), ...arc(0.47, 0.75, 0.13, 0.1, 0, Math.PI * 0.9)]],
    [[P(0.3, 0.3), P(0.5, 0.6)], [P(0.7, 0.3), P(0.4, 0.9)]],
    // the teacher's own y: a short left hook and a right stick with a small curl (looks a bit like u)
    [[P(0.33, 0.28), ...arc(0.43, 0.4, 0.1, 0.12, Math.PI, Math.PI * 0.4)], [P(0.68, 0.27), P(0.66, 0.5), ...arc(0.5, 0.52, 0.17, 0.12, 0, Math.PI * 0.85)]],
    [[P(0.33, 0.28), ...arc(0.45, 0.4, 0.12, 0.14, Math.PI, Math.PI * 0.3), P(0.62, 0.3)], [P(0.66, 0.28), P(0.65, 0.55), ...arc(0.48, 0.56, 0.17, 0.1, 0, Math.PI * 0.9)]],
  ],
  u: [[u(0.3, 0.62, 0.35, 0.68), line(P(0.62, 0.35), P(0.63, 0.68))], [u(0.3, 0.62, 0.35, 0.68)], [[...u(0.3, 0.62, 0.35, 0.68), ...line(P(0.62, 0.35), P(0.64, 0.7))]]],
  n: [[line(P(0.3, 0.35), P(0.3, 0.68)), [P(0.3, 0.48), ...arc(0.45, 0.5, 0.15, 0.13, Math.PI, 2 * Math.PI), P(0.6, 0.68)]], [[...line(P(0.3, 0.68), P(0.3, 0.4)), ...arc(0.45, 0.48, 0.15, 0.1, Math.PI, 2 * Math.PI), P(0.6, 0.68)]]],
  s: [[[...arc(0.5, 0.4, 0.13, 0.09, -0.3, -Math.PI * 1.5, 10), ...arc(0.5, 0.58, 0.13, 0.09, -Math.PI / 2, Math.PI * 0.8, 10)]]],
  r: [[line(P(0.4, 0.38), P(0.4, 0.68)), [P(0.4, 0.5), ...arc(0.53, 0.47, 0.13, 0.08, Math.PI, Math.PI * 1.85, 8)]], [[...line(P(0.4, 0.68), P(0.4, 0.4)), ...arc(0.53, 0.47, 0.13, 0.08, Math.PI, Math.PI * 1.85, 8)]]],
  l: [[[...line(P(0.4, 0.2), P(0.4, 0.66)), ...line(P(0.4, 0.66), P(0.66, 0.66))]]],
  e: [[[...line(P(0.33, 0.52), P(0.64, 0.52)), ...arc(0.48, 0.52, 0.16, 0.13, 0, -Math.PI * 1.75, 16)]]],
  a: [[[...arc(0.47, 0.53, 0.14, 0.12, -0.2, 2 * Math.PI - 0.3, 18), ...line(P(0.61, 0.42), P(0.63, 0.67))]], [arc(0.47, 0.53, 0.14, 0.12, -0.2, 2 * Math.PI - 0.1, 18), line(P(0.62, 0.4), P(0.63, 0.67))]],
}
