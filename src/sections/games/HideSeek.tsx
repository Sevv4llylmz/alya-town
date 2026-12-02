import { useEffect, useMemo, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { HIDE, HIDE_ANIMALS, type HideZone } from '../../content'
import { play, sfx } from '../../audio'
import { right, wrong } from '../../game'
import { Scene, type It } from '../../components/Scene'
import { Foot, img, shuffle } from '../../components/ui'

const G = 565
// the room (1000 x 600): table on the left, open bag in the middle, book on the right
const TABLE: It = { k: 'obj/table', x: 200, y: G, h: 300 }
const BAG: It = { k: 'obj/bag', x: 520, y: G, h: 320 }
const BOOK: It = { k: 'obj/book', x: 820, y: G, h: 120 }
/** drop areas in % of the room */
const ZONES: Record<HideZone, { l: number; t: number; w: number; h: number }> = {
  'on-table': { l: 5, t: 22, w: 30, h: 26 },
  'under-table': { l: 8, t: 58, w: 24, h: 38 },
  'in-bag': { l: 40, t: 34, w: 24, h: 60 },
  'on-book': { l: 70, t: 50, w: 24, h: 30 },
}
const STAND: Record<string, [string, number]> = { lizard: ['pose/lizard', 110], rat: ['pose/rat-sit', 150], spider: ['pose/spider', 110], frog: ['pose/frog-sit', 140], cat: ['cat/sit', 190] }
const LOW: Record<string, [string, number]> = { lizard: ['pose/lizard', 90], rat: ['pose/rat-crouch', 100], spider: ['pose/spider', 95], frog: ['pose/frog-sit', 110], cat: ['cat/crouch', 110] }
const PEEK: Record<string, [string, number, number]> = { frog: ['pose/frog-peek', 120, 60], lizard: ['pose/lizard', 130, 50], spider: ['pose/spider', 120, 55], cat: ['cat/sit', 200, 100], rat: ['pose/rat-sit', 150, 70] }
const icon = (a: string) => (a === 'cat' ? 'cat/sit' : 'animal/' + a)

/** the room with the animal (when placed) drawn in the right order (behind the table legs, inside the bag) */
function room(animal: string | null, z: HideZone | null): It[] {
  const items: It[] = []
  if (animal && z === 'under-table') {
    const [k, h] = LOW[animal]
    items.push({ k, x: TABLE.x, y: G - 2, h })
  }
  items.push(TABLE)
  if (animal && z === 'on-table') {
    const [k, h] = STAND[animal]
    items.push({ k, x: TABLE.x, y: G - 300 + 28, h: h * 0.85 })
  }
  items.push(BAG)
  if (animal && z === 'in-bag') {
    const [k, h, dy] = PEEK[animal]
    items.push({ k, x: BAG.x, y: G - 320 * 0.6 + dy, h }, { ...BAG, front: 0.4 })
  }
  items.push(BOOK)
  if (animal && z === 'on-book') {
    const [k, h] = STAND[animal]
    items.push({ k, x: BOOK.x, y: G - 120 * 0.62, h: h * 0.8 })
  }
  return items
}

/** Hide and seek: "Put the frog in the bag!" Drag the animal there (or tap the animal, then the place). */
export function HideSeek({ onDone }: { onDone: () => void }) {
  const rounds = useMemo(() => {
    const zones: HideZone[] = shuffle(['on-table', 'under-table', 'in-bag', 'on-book', 'in-bag', 'under-table'])
    const animals = shuffle([...HIDE_ANIMALS, ...HIDE_ANIMALS]).slice(0, 6)
    return zones.map((z, k) => ({ z, a: animals[k] }))
  }, [])
  const [i, setI] = useState(0)
  const r = rounds[i]
  const line = HIDE[r.a + '|' + r.z]
  const [placed, setPlaced] = useState<HideZone | null>(null)
  const [picked, setPicked] = useState(false)
  const [miss, setMiss] = useState<HideZone | null>(null)
  const done = placed === r.z
  useEffect(() => {
    setPlaced(null)
    setPicked(false)
    const t = setTimeout(() => play('en', line.put.en), 250)
    return () => clearTimeout(t)
  }, [i, line.put.en])

  function drop(z: HideZone) {
    if (done) return
    if (z === r.z) {
      setPlaced(z)
      right({ quiet: true })
      sfx('good')
      setTimeout(() => play('en', line.is.en), 250)
    } else {
      wrong()
      setMiss(z)
      setTimeout(() => setMiss(null), 600)
    }
    setPicked(false)
  }
  // drag the animal from the tray; it follows the finger and lands where it is let go
  const ghost = useRef<HTMLImageElement>(null)
  const dragging = useRef<{ x0: number; y0: number; moved: boolean } | null>(null)
  const onDown = (e: React.PointerEvent) => {
    if (done) return
    try {
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    dragging.current = { x0: e.clientX, y0: e.clientY, moved: false }
  }
  const onMove = (e: React.PointerEvent) => {
    const d = dragging.current
    if (!d || !ghost.current) return
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true
    ghost.current.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`
  }
  const onUp = (e: React.PointerEvent) => {
    const d = dragging.current
    dragging.current = null
    if (!d || !ghost.current) return
    ghost.current.style.transform = ''
    if (!d.moved) return setPicked((p) => !p)
    ghost.current.style.visibility = 'hidden'
    const z = (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-zone]') as HTMLElement | null)?.dataset.zone as HideZone | undefined
    ghost.current.style.visibility = ''
    if (z) drop(z)
  }
  return (
    <>
      <div className="body hide-body">
        <div className="hide-ask">
          <button className="btn btn-sun round" aria-label="Listen" onClick={() => play('en', line.put.en)}>
            <Volume2 size={28} />
          </button>
          <span className="q-text">{done ? line.is.en : line.put.en}</span>
          {done && <span className="cap-tr">{line.is.tr}</span>}
        </div>
        <div className="hide-room">
          <Scene items={room(done ? r.a : null, placed)} className="hide-scene" />
          {(Object.keys(ZONES) as HideZone[]).map((z) => (
            <button
              key={z}
              className={'zone' + (picked ? ' hint' : '') + (miss === z ? ' miss' : '')}
              data-zone={z}
              aria-label={z}
              style={{ left: ZONES[z].l + '%', top: ZONES[z].t + '%', width: ZONES[z].w + '%', height: ZONES[z].h + '%' }}
              onClick={() => picked && drop(z)}
            />
          ))}
        </div>
        <div className="hide-tray">
          {!done && (
            <img
              ref={ghost}
              className={'drag-animal' + (picked ? ' picked' : '')}
              src={img(icon(r.a))}
              alt={r.a}
              draggable={false}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              data-testid="drag-animal"
            />
          )}
        </div>
      </div>
      <Foot
        left={
          <span className="dots">
            {rounds.map((_, k) => (
              <span key={k} className={'dot' + (k < i || (k === i && done) ? ' done' : k === i ? ' now' : '')} />
            ))}
          </span>
        }
        ready={done}
        next={() => (i + 1 < rounds.length ? setI(i + 1) : onDone())}
      />
    </>
  )
}
