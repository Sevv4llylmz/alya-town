import { FILL, GT, PRONS, PT, type Be } from '../content'
import { Train } from './games/Train'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { img, shuffle } from '../components/ui'
import type { StepDef } from './Section'

/** am / is / are always in the same colour, so the pairs stick */
export const BeWord = ({ be }: { be: Be }) => <span className={'be be-' + be}>{be}</span>
const Pic = ({ k, cls }: { k: string; cls: string }) => <img className={cls} src={img(k)} alt="" draggable={false} />
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const BE: Be[] = ['am', 'is', 'are']
/** "You ___ my friends." and, once right, "You are my friends." with the Turkish */
export const blankRound = (key: string, pic: string, pre: string, be: Be, post: string, tr: string): Round => ({
  key,
  visual: <Pic k={pic} cls="big-pic" />,
  caption: (
    <span className="q-text">
      {pre} <span className="blank">___</span> {post}
    </span>
  ),
  captionDone: (
    <Solved tr={tr}>
      {pre} <BeWord be={be} /> {post}
    </Solved>
  ),
  options: BE.map((b) => ({ id: b, body: <BeWord be={b} /> })),
  answer: be,
  say: { voice: 'en', text: `${pre} ${be} ${post}` },
})

function beRounds(): Round[] {
  return shuffle(PRONS).map((p) => blankRound('be-' + p.id, p.pic, cap(p.p), p.be, p.line.en.slice(cap(p.p).length + p.be.length + 2), p.line.tr))
}
function whoRounds(): Round[] {
  return shuffle(PRONS).map((p) => {
    // two different words on the buttons (never "You" twice)
    const wrong = shuffle(PRONS.filter((x) => x.p !== p.p)).filter((x, k, a) => a.findIndex((y) => y.p === x.p) === k).slice(0, 2)
    return {
      key: 'who-' + p.id,
      visual: <Pic k={p.pic} cls="big-pic" />,
      caption: <span className="q-text">Who? · Kim?</span>,
      options: [p, ...wrong].map((x) => ({ id: x.id, body: <span className="opt-text">{cap(x.p)}</span>, tr: x.tr })),
      answer: p.id,
      say: { voice: 'en', text: p.line.en },
    }
  })
}
function fillRounds(): Round[] {
  return shuffle(FILL).map((f) => blankRound('fill-' + f.pre + f.post, f.pic, f.pre, f.be, f.post, f.tr))
}

export const pronounSteps: StepDef[] = [
  {
    name: 'I, you, he…',
    line: PT.learn,
    render: (done) => (
      <Deck
        wide
        onDone={done}
        cards={PRONS.map((p) => ({
          key: p.id,
          front: (
            <>
              <Pic k={p.pic} cls="card-pic wide-pic" />
              <span className="big-word">
                <span className={'pron be-' + p.be}>{cap(p.p)}</span> <BeWord be={p.be} />
              </span>
              <span className="card-sentence">{p.line.en}</span>
            </>
          ),
          back: (
            <>
              <span className="big-tr">{p.tr}</span>
              <span className="card-sentence tr-s">{p.line.tr}</span>
            </>
          ),
          say: [{ voice: 'en', text: p.line.en }],
          sayBack: [{ voice: 'tr', text: p.tr }, { voice: 'tr', text: p.line.tr }],
        }))}
      />
    ),
  },
  { name: 'am / is / are', line: PT.be, render: (done) => <Quiz rounds={beRounds()} onDone={done} /> },
  { name: 'Who?', line: PT.who, render: (done) => <Quiz rounds={whoRounds()} onDone={done} /> },
  { name: 'Train', line: GT.train, render: (done) => <Train onDone={done} /> },
  { name: 'Sentences', line: PT.fill, render: (done) => <Quiz rounds={fillRounds()} onDone={done} doneLabel="Finish" /> },
]
