import sizes from '../sprites.json'
import type { Prep, PrepRound } from '../content'
import { img } from './ui'

const S = sizes as unknown as Record<string, Record<string, [number, number]>>
export const ratio = (k: string) => {
  const [f, n] = k.split('/')
  const s = S[f]?.[n]
  return s ? s[0] / s[1] : 1
}

/** one sprite in a 1000 x 600 picture: x = centre, y = bottom, h = height; `front` = only draw below that part */
export interface It {
  k: string
  x: number
  y: number
  h: number
  front?: number
}
export function Scene({ items, className = '' }: { items: It[]; className?: string }) {
  return (
    <div className={'scene ' + className}>
      <div className="scene-in">
        {items.map((it, i) => (
          <img
            key={i}
            src={img(it.k)}
            alt=""
            draggable={false}
            style={{
              position: 'absolute',
              left: `${((it.x - (it.h * ratio(it.k)) / 2) / 1000) * 100}%`,
              top: `${((it.y - it.h) / 600) * 100}%`,
              height: `${(it.h / 600) * 100}%`,
              clipPath: it.front ? `inset(${it.front * 100}% 0 0 0)` : undefined,
            }}
          />
        ))}
      </div>
    </div>
  )
}

const G = 565 // floor line
const thingPic = { bag: 'obj/bag', table: 'obj/table', book: 'obj/book', backpack: 'obj/backpack' }
/** the ten pictures of the description game: animal + thing, drawn in the right order */
export function prepItems(r: Pick<PrepRound, 'animal' | 'prep' | 'thing'>): It[] {
  const { animal, prep, thing } = r
  const X = 500
  if (thing === 'table') {
    const t: It = { k: thingPic.table, x: X, y: G, h: 340 }
    const top = G - 340 // table top
    if (prep === 'on') return [t, { ...animalOn(animal, top + 34), h: animalOn(animal, 0).h * 0.85 }]
    if (animal === 'spider') return [t, { k: 'pose/spider-hang', x: X + 40, y: top + 270, h: 230 }]
    const a = animal === 'cat' ? { k: 'cat/sleep', x: X, y: G - 4, h: 120 } : { k: 'pose/rat-crouch', x: X, y: G - 4, h: 110 }
    return [a, t]
  }
  if (thing === 'book') {
    const b: It = { k: thingPic.book, x: X, y: G, h: 150 }
    return [b, animalOn(animal, G - 150 * 0.62)]
  }
  if (thing === 'backpack') {
    const b: It = { k: thingPic.backpack, x: X, y: G, h: 360 }
    return [b, animalOn(animal, G - 360 * 0.93)]
  }
  // bag: "on" sits on the handbag, "in" peeks out of the open shopping bag
  if (prep === 'on') {
    const b: It = { k: 'obj/handbag', x: X, y: G, h: 330 }
    return [b, animalOn(animal, G - 330 * 0.64)]
  }
  const bag: It = { k: thingPic.bag, x: X, y: G, h: 360 }
  const rim = G - 360 * 0.6
  const inside: Record<string, It> = {
    frog: { k: 'pose/frog-peek', x: X, y: rim + 70, h: 130 },
    lizard: { k: 'pose/lizard', x: X + 10, y: rim + 60, h: 150 },
    spider: { k: 'pose/spider', x: X, y: rim + 60, h: 130 },
    cat: { k: 'cat/sit', x: X, y: rim + 110, h: 220 },
    rat: { k: 'pose/rat-sit', x: X, y: rim + 80, h: 170 },
  }
  return [bag, inside[animal], { ...bag, front: 0.4 }]
}
function animalOn(animal: string, y: number): It {
  const k: Record<string, [string, number]> = { lizard: ['pose/lizard', 120], rat: ['pose/rat-sit', 170], spider: ['pose/spider', 120], frog: ['pose/frog-sit', 160], cat: ['cat/sit', 220] }
  const [pic, h] = k[animal]
  return { k: pic, x: 500, y, h }
}
export const PREP_COLOURS: Record<Prep, string> = { in: '#3f6fd6', on: '#3fae6a', under: '#e0709b' }
