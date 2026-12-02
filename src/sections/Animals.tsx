import { Catch } from './games/Catch'
import { HideSeek } from './games/HideSeek'
import { GT, ANIMALS, AT, FIND_SHAPE, PREP_ROUNDS, PREP_TR, SHAPES, SHAPE_THINGS, type Prep, type Shape } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { Scene, prepItems } from '../components/Scene'
import { img, shuffle } from '../components/ui'
import type { StepDef } from './Section'

export function ShapeSvg({ s, size = 120 }: { s: Shape; size?: number }) {
  const c = SHAPES.find((x) => x.id === s)!.colour
  const st = { fill: c, stroke: '#fff', strokeWidth: 4, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 120 100" width={size} height={(size * 100) / 120} className="shape" aria-label={s}>
      {s === 'triangle' && <polygon points="60,8 112,92 8,92" {...st} />}
      {s === 'square' && <rect x="18" y="8" width="84" height="84" rx="4" {...st} />}
      {s === 'circle' && <circle cx="60" cy="50" r="44" {...st} />}
      {s === 'rectangle' && <rect x="6" y="22" width="108" height="58" rx="4" {...st} />}
      {s === 'parallelogram' && <polygon points="34,20 114,20 86,82 6,82" {...st} />}
    </svg>
  )
}
const Pic = ({ k, cls }: { k: string; cls: string }) => <img className={cls} src={img(k)} alt="" draggable={false} />
/** the sentence with the in / on / under word coloured, or a blank */
function PrepSentence({ animal, prep, thing, blank }: { animal: string; prep: Prep; thing: string; blank?: boolean }) {
  return (
    <span className="q-text">
      The {animal} is {blank ? <span className="blank">___</span> : <span className={'prep prep-' + prep}>{prep}</span>} the {thing}.
    </span>
  )
}

function shapeRounds(): Round[] {
  const find: Round[] = shuffle(SHAPES).map((s) => ({
    key: 'find-' + s.id,
    ask: { voice: 'en', text: FIND_SHAPE[s.id].en },
    options: SHAPES.map((x) => ({ id: x.id, body: <ShapeSvg s={x.id} size={110} /> })),
    answer: s.id,
    say: { voice: 'en', text: s.id },
    layout: 'pics',
  }))
  const things: Round[] = SHAPE_THINGS.map((t) => ({
    key: 'thing-' + t.pic,
    visual: <Pic k={t.pic} cls="big-pic obj" />,
    caption: <span className="q-text">What shape is it? · Hangi şekil?</span>,
    captionDone: <Solved tr={t.line.tr}>{t.line.en}</Solved>,
    options: SHAPES.filter((x) => x.id !== 'parallelogram').map((x) => ({ id: x.id, body: <span className="opt-text">{x.id}</span>, tr: x.tr })),
    answer: t.shape,
    say: { voice: 'alya', text: t.line.en },
  }))
  return [...find, ...things]
}
export const prepRound = (r: (typeof PREP_ROUNDS)[number]): Round => ({
    key: 'test-' + r.n,
    visual: <Scene items={prepItems(r)} />,
    caption: <PrepSentence {...r} blank />,
    captionDone: (
      <>
        <PrepSentence {...r} />
        <span className="cap-tr">{r.line.tr}</span>
      </>
    ),
    options: (['in', 'on', 'under'] as Prep[]).map((p) => ({ id: p, body: <span className={'opt-text prep prep-' + p}>{p}</span>, tr: PREP_TR[p] })),
    answer: r.prep,
    say: { voice: 'en', text: r.line.en },
})
const prepTest = () => shuffle(PREP_ROUNDS).map(prepRound)

export const animalSteps: StepDef[] = [
  {
    name: 'Animals',
    line: AT.animals,
    render: (done) => (
      <Deck
        onDone={done}
        cards={ANIMALS.map((a) => ({
          key: a.id,
          front: (
            <>
              <Pic k={a.pic} cls="card-pic" />
              <span className="big-word">{a.id}</span>
            </>
          ),
          back: <span className="big-tr">{a.tr}</span>,
          say: [{ voice: 'en', text: a.id }],
          sayBack: [{ voice: 'tr', text: a.tr }],
        }))}
      />
    ),
  },
  {
    name: 'Shapes',
    line: AT.shapes,
    render: (done) => (
      <Deck
        onDone={done}
        cards={SHAPES.map((s) => ({
          key: s.id,
          front: (
            <>
              <ShapeSvg s={s.id} size={230} />
              <span className="big-word">{s.id}</span>
            </>
          ),
          back: <span className="big-tr">{s.tr}</span>,
          say: [{ voice: 'en', text: s.id }],
          sayBack: [{ voice: 'tr', text: s.tr }],
        }))}
      />
    ),
  },
  { name: 'Catch', line: GT.catch, render: (done) => <Catch onDone={done} /> },
  { name: 'Find the shape', line: AT.findShape, render: (done) => <Quiz rounds={shapeRounds()} onDone={done} /> },
  {
    name: 'In, on, under',
    line: AT.learn,
    render: (done) => (
      <Deck
        wide
        onDone={done}
        cards={PREP_ROUNDS.map((r) => ({
          key: 'p' + r.n,
          front: (
            <>
              <Scene items={prepItems(r)} className="card-scene" />
              <PrepSentence {...r} />
            </>
          ),
          back: (
            <>
              <span className="big-tr">{PREP_TR[r.prep]}</span>
              <span className="card-sentence tr-s">{r.line.tr}</span>
            </>
          ),
          say: [{ voice: 'en', text: r.line.en }],
          sayBack: [{ voice: 'tr', text: r.line.tr }],
        }))}
      />
    ),
  },
  { name: 'Hide and seek', line: GT.hide, render: (done) => <HideSeek onDone={done} /> },
  { name: 'Test', line: AT.test, render: (done) => <Quiz rounds={prepTest()} onDone={done} doneLabel="Finish" /> },
]
