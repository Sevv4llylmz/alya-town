import { BE_TR, FILL, PRONS, PT, type Be } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, type Round } from '../components/Quiz'
import { img, shuffle } from '../components/ui'
import type { StepDef } from './Section'

/** am / is / are always in the same colour, so the pairs stick */
export const BeWord = ({ be }: { be: Be }) => <span className={'be be-' + be}>{be}</span>
const Pic = ({ k, cls }: { k: string; cls: string }) => <img className={cls} src={img(k)} alt="" draggable={false} />
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

function beRounds(): Round[] {
  return shuffle(PRONS).map((p) => ({
    key: 'be-' + p.id,
    // only the pronoun is said: the sentence would give the answer away
    ask: { voice: 'en', text: p.p },
    visual: <Pic k={p.pic} cls="big-pic" />,
    caption: (
      <span className="q-text">
        <span className={'pron be-' + p.be}>{cap(p.p)}</span> ___ ?
      </span>
    ),
    options: (['am', 'is', 'are'] as Be[]).map((b) => ({ id: b, body: <BeWord be={b} /> })),
    answer: p.be,
    after: p.line,
  }))
}
function whoRounds(): Round[] {
  return shuffle(PRONS).map((p) => {
    const wrong = shuffle(PRONS.filter((x) => x.p !== p.p)).slice(0, 2)
    return {
      key: 'who-' + p.id,
      visual: <Pic k={p.pic} cls="big-pic" />,
      caption: <span className="q-text">Who? · Kim?</span>,
      options: [p, ...wrong].map((x) => ({ id: x.id, body: <span className="opt-text">{cap(x.p)} {x.id === 'youall' ? '(siz)' : x.id === 'you' ? '(sen)' : ''}</span> })),
      answer: p.id,
      after: p.line,
    }
  })
}
function fillRounds(): Round[] {
  return shuffle(FILL).map((f) => ({
    key: 'fill-' + f.pre + f.post,
    visual: <Pic k={f.pic} cls="big-pic" />,
    caption: (
      <span className="q-text">
        {f.pre} <span className="blank">___</span> {f.post}
      </span>
    ),
    options: (['am', 'is', 'are'] as Be[]).map((b) => ({ id: b, body: <BeWord be={b} /> })),
    answer: f.be,
    after: { en: `${f.pre} ${f.be} ${f.post}`, tr: f.tr },
  }))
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
              <span className="big-tr">
                {p.p} = {p.tr}
              </span>
              <span className="card-sentence tr-s">{p.line.tr}</span>
              <span className="small-en">
                {cap(p.p)} {p.be} · <span className={'be-' + p.be + ' plain'}>{p.be}</span> → {BE_TR[p.be]}
              </span>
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
  { name: 'Sentences', line: PT.fill, render: (done) => <Quiz rounds={fillRounds()} onDone={done} doneLabel="Finish" /> },
]
