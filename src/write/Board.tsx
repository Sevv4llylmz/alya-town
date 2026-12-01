import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Check, Eraser, RotateCcw, Undo2 } from 'lucide-react'
import { read, resample, type Pt, type Reading } from './recognize'
import { checkWord, type CheckResult } from './check'

type Stroke = Pt[]
const INK = '#3d2a66'

/**
 * Writing board: one box per letter (the word length + 2, so the number of boxes does not give the answer away).
 * The child writes with a finger, a pen or the mouse. "Check" reads every box on the device and colours the result.
 */
export function Board({ word, onResult, attempt }: { word: string; onResult: (r: CheckResult) => void; attempt: number }) {
  const count = Math.min(12, word.length + 2)
  const [strokes, setStrokes] = useState<Stroke[][]>(() => Array.from({ length: count }, () => []))
  const [result, setResult] = useState<CheckResult | null>(null)
  const [readings, setReadings] = useState<(Reading | null)[]>([])
  const [forced, setForced] = useState<Set<number>>(new Set())
  const [busy, setBusy] = useState(false)
  const order = useRef<number[]>([]) // which box got the last stroke (for undo)
  const wrap = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(96)
  const [wrapRows, setWrap] = useState(false)

  useEffect(() => {
    setStrokes(Array.from({ length: count }, () => []))
    setResult(null)
    setForced(new Set())
    order.current = []
  }, [word, attempt, count])

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const fit = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      // one row when the boxes stay big enough, otherwise two rows (phones)
      const one = Math.min(160, (w - (count - 1) * 8) / count, h - 20)
      const per = Math.ceil(count / 2)
      const two = Math.min(160, (w - (per - 1) * 8) / per, (h - 30) / 2)
      setSize(Math.max(40, one >= 70 || two <= one ? one : two))
      setWrap(one < 70 && two > one)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [count])

  const setBox = (i: number, s: Stroke[]) => setStrokes((all) => all.map((x, k) => (k === i ? s : x)))
  const anyInk = strokes.some((s) => s.length)

  function runCheck(f = forced) {
    setBusy(true)
    // let the "checking" label paint first
    setTimeout(() => {
      const rs = strokes.map((s) => {
        const pts = s.flat()
        if (pts.length < 2) return null
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
        for (const p of pts) {
          minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x)
          minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y)
        }
        if (Math.max(maxX - minX, maxY - minY) < 0.06) return null // a tiny accidental dot
        return read(resample(s))
      })
      const r = checkWord(word, rs, f)
      setReadings(rs)
      setResult(r)
      setBusy(false)
      onResult(r)
    }, 30)
  }
  // a red box the child (or teacher) says is right: count it as right and check again
  function forceRight(i: number) {
    const f = new Set(forced).add(i)
    setForced(f)
    const r = checkWord(word, readings, f)
    setResult(r)
    onResult(r)
  }

  return (
    <div className="board" data-word={import.meta.env.DEV ? word : undefined}>
      <div className="board-boxes" ref={wrap}>
        <div className={'board-row' + (wrapRows ? ' two-rows' : '')} style={wrapRows ? { maxWidth: Math.ceil(count / 2) * (size + 8) + 40 } : undefined}>
          {strokes.map((s, i) => (
            <div key={i} className="box-slot">
              {result && result.gaps.some((g) => g.after === i - 1 && i === 0) && <Gap />}
              <LetterBox
                size={size}
                strokes={s}
                mark={result?.boxes[i]}
                disabled={!!result}
                onChange={(ns) => {
                  if (ns.length > s.length) order.current.push(i)
                  setBox(i, ns)
                }}
                onTap={() => result?.boxes[i] === 'wrong' && forceRight(i)}
              />
              {result && result.gaps.some((g) => g.after === i) && <Gap />}
            </div>
          ))}
        </div>
      </div>
      {result && (
        <div className="answer-row" data-testid="answer">
          {word.split('').map((ch, k) => (
            <span key={k} className={'ans-letter ' + result.letters[k]}>
              {ch}
            </span>
          ))}
        </div>
      )}
      <div className="board-tools">
        {!result ? (
          <>
            <button
              className="btn btn-cream"
              aria-label="Undo"
              disabled={!anyInk}
              onClick={() => {
                const i = order.current.pop()
                if (i !== undefined) setBox(i, strokes[i].slice(0, -1))
              }}
            >
              <Undo2 size={26} /> Geri al
            </button>
            <button className="btn btn-cream" aria-label="Clear" disabled={!anyInk} onClick={() => (setStrokes(strokes.map(() => [])), (order.current = []))}>
              <Eraser size={26} /> Temizle
            </button>
            <button className="btn btn-teal big-btn" disabled={!anyInk || busy} onClick={() => runCheck()}>
              <Check size={30} strokeWidth={3} /> {busy ? 'Bakıyorum…' : 'Check'}
            </button>
          </>
        ) : (
          !result.allRight && (
            <span className="hint-red">
              <RotateCcw size={20} /> Kırmızı kutuyu doğru yazdıysan ona dokun.
            </span>
          )
        )}
      </div>
    </div>
  )
}

const Gap = () => (
  <span className="gap-mark" aria-label="missing letter">
    <span>?</span>
  </span>
)

/** one box with handwriting guide lines; strokes are kept in 0..1 coordinates */
function LetterBox({ size, strokes, mark, disabled, onChange, onTap }: { size: number; strokes: Stroke[]; mark?: string; disabled: boolean; onChange: (s: Stroke[]) => void; onTap: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const drawing = useRef<Stroke | null>(null)
  // our own copy of the strokes: fast pen moves arrive before React re-renders, so the props can be one
  // step behind and would drop the previous stroke
  const mine = useRef(strokes)
  if (!drawing.current) mine.current = strokes

  useEffect(() => {
    const c = cv.current!
    const dpr = window.devicePixelRatio || 1
    c.width = size * dpr
    c.height = size * dpr
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, size, size)
    // guide lines: top, dashed middle, base line
    g.strokeStyle = '#d8cdee'
    g.lineWidth = 1.5
    for (const [y, dash] of [[0.2, false], [0.5, true], [0.8, false]] as const) {
      g.setLineDash(dash ? [6, 6] : [])
      g.beginPath()
      g.moveTo(4, y * size)
      g.lineTo(size - 4, y * size)
      g.stroke()
    }
    g.setLineDash([])
    g.strokeStyle = INK
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.lineWidth = Math.max(4, size / 18)
    for (const s of strokes) {
      g.beginPath()
      s.forEach((p, k) => (k ? g.lineTo(p.x * size, p.y * size) : g.moveTo(p.x * size, p.y * size)))
      if (s.length === 1) g.lineTo(s[0].x * size + 0.1, s[0].y * size + 0.1)
      g.stroke()
    }
  }, [strokes, size])

  const pos = (e: React.PointerEvent) => {
    const r = cv.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
  }
  return (
    <canvas
      ref={cv}
      className={'letter-box' + (mark ? ' mark-' + mark : '')}
      style={{ width: size, height: size }}
      onPointerDown={(e) => {
        if (disabled) return onTap()
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          /* some pens do not allow capture; drawing still works */
        }
        drawing.current = [pos(e)]
        mine.current = [...mine.current, drawing.current]
        onChange(mine.current)
      }}
      onPointerMove={(e) => {
        if (!drawing.current) return
        drawing.current.push(pos(e))
        mine.current = [...mine.current.slice(0, -1), [...drawing.current]]
        onChange(mine.current)
      }}
      onPointerUp={() => (drawing.current = null)}
      onPointerCancel={() => (drawing.current = null)}
    />
  )
}
