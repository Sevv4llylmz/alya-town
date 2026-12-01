/**
 * Compare what the child wrote (one box per letter, empty boxes are skipped) with the word.
 * Edit-distance alignment: a box "matches" a letter when the reader says it could be that letter.
 * Result: every written box is ok / wrong / extra, every letter of the word is ok / wrong / missing.
 */
import { fits, type Reading } from './recognize'

export type BoxMark = 'ok' | 'wrong' | 'extra' | 'empty'
export type LetterMark = 'ok' | 'wrong' | 'missing'
export interface CheckResult {
  boxes: BoxMark[]
  letters: LetterMark[]
  /** for each word letter that is missing: after which box index the orange gap goes (-1 = before the first) */
  gaps: { after: number; letter: number }[]
  allRight: boolean
}

export function checkWord(word: string, readings: (Reading | null)[], forced: Set<number> = new Set()): CheckResult {
  const idx = readings.map((r, i) => (r ? i : -1)).filter((i) => i >= 0)
  const w = word.toLowerCase()
  const n = idx.length
  const m = w.length
  const same = (a: number, b: number) => forced.has(idx[a]) ? true : fits(readings[idx[a]]!, w[b])
  // D[i][j] = cost of first i boxes against first j letters
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = 0; i <= n; i++) D[i][0] = i
  for (let j = 0; j <= m; j++) D[0][j] = j
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (same(i - 1, j - 1) ? 0 : 1), D[i - 1][j] + 1, D[i][j - 1] + 1)
  const boxes: BoxMark[] = readings.map((r) => (r ? 'extra' : 'empty'))
  const letters: LetterMark[] = new Array(m).fill('missing')
  const gaps: CheckResult['gaps'] = []
  let i = n, j = m
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (same(i - 1, j - 1) ? 0 : 1)) {
      const ok = same(i - 1, j - 1)
      boxes[idx[i - 1]] = ok ? 'ok' : 'wrong'
      letters[j - 1] = ok ? 'ok' : 'wrong'
      i--, j--
    } else if (j > 0 && (i === 0 || D[i][j] === D[i][j - 1] + 1)) {
      letters[j - 1] = 'missing'
      gaps.push({ after: i > 0 ? idx[i - 1] : -1, letter: j - 1 })
      j--
    } else {
      boxes[idx[i - 1]] = 'extra'
      i--
    }
  }
  gaps.reverse()
  return { boxes, letters, gaps, allRight: letters.every((l) => l === 'ok') && boxes.every((b) => b === 'ok' || b === 'empty') }
}
