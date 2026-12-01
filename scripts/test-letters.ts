// How good is the letter reader? Leave-one-font-out: each font is "the child", the others are the templates.
// Run: npx tsx scripts/test-letters.ts
import raw from '../src/write/letters.json'
import { _templates, scores, RATIO } from '../src/write/recognize'

const data = raw as Record<string, number[][][]>
const letters = Object.keys(data)
const nFonts = Math.max(...letters.map((l) => data[l].length))
let top1 = 0, fitOk = 0, n = 0, falseFit = 0, nWrong = 0
const confusions: Record<string, number> = {}
for (let f = 0; f < nFonts; f++) {
  // take font f out of the templates
  const saved: Record<string, typeof _templates[string]> = {}
  for (const l of letters) {
    saved[l] = _templates[l]
    _templates[l] = _templates[l].filter((_, i) => i !== f)
  }
  for (const l of letters) {
    const c = data[l][f]
    if (!c) continue
    const s = scores(c.map(([x, y]) => ({ x, y })))
    n++
    if (s[0].ch === l) top1++
    else confusions[`${l}->${s[0].ch}`] = (confusions[`${l}->${s[0].ch}`] ?? 0) + 1
    const near = s.filter((x) => x.d <= s[0].d * RATIO).map((x) => x.ch).slice(0, 4)
    if (near.includes(l)) fitOk++
    // a wrong letter written where another was expected: how often would we wrongly accept it?
    for (const other of letters) {
      if (other === l) continue
      nWrong++
      if (near.includes(other)) falseFit++
    }
  }
  for (const l of letters) _templates[l] = saved[l]
}
console.log(`fonts ${nFonts}, samples ${n}`)
console.log(`top-1 ${((100 * top1) / n).toFixed(1)}%  right letter accepted ${((100 * fitOk) / n).toFixed(1)}%  wrong letter accepted ${((100 * falseFit) / nWrong).toFixed(2)}%`)
console.log(Object.entries(confusions).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `${k}:${v}`).join('  '))
