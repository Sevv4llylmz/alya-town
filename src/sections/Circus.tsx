import { CT, FEELINGS, FEEL_TR, FILL, PREP_ROUNDS, SPELL, lookAlikes, numWord, type Feeling } from '../content'
import { Quiz, type Round } from '../components/Quiz'
import { img, shuffle } from '../components/ui'
import { prepRound } from './Animals'
import { blankRound } from './Pronouns'
import type { StepDef } from './Section'

/**
 * The finale in the circus tent: a show in six short acts that mixes everything (numbers 1-100 by
 * listening and reading, feelings, in / on / under, am / is / are and the tricky spellings).
 * Nothing is written here, she only reads, listens and taps.
 */
const randomNumbers = (k: number) => shuffle(Array.from({ length: 100 }, (_, i) => i + 1)).slice(0, k)
const ballOptions = (n: number) => shuffle([n, ...shuffle(lookAlikes(n)).slice(0, 3)]).map((x) => ({ id: String(x), body: <span className="ball-num">{x}</span> }))

function ballRounds(): Round[] {
  return randomNumbers(8).map((n) => ({
    key: 'ball-' + n,
    ask: { voice: 'en', text: numWord(n) },
    options: ballOptions(n),
    answer: String(n),
    say: { voice: 'en', text: numWord(n) },
    layout: 'balls',
  }))
}
function readRounds(): Round[] {
  return randomNumbers(6).map((n) => ({
    key: 'read-' + n,
    caption: <span className="num-word">{numWord(n)}</span>,
    options: ballOptions(n),
    answer: String(n),
    say: { voice: 'en', text: numWord(n) },
    layout: 'balls',
  }))
}
function clownRounds(): Round[] {
  return shuffle(FEELINGS)
    .slice(0, 5)
    .map((f, k) => {
      const who = k % 2 ? 'teacher' : 'alya'
      const opts = [f, ...shuffle(FEELINGS.filter((x) => x !== f)).slice(0, 2)] as Feeling[]
      return {
        key: 'clown-' + f,
        visual: <img className="big-pic" src={img(`${who}/${f}`)} alt="" draggable={false} />,
        caption: <span className="q-text">{who === 'teacher' ? 'How is she?' : 'How are you, Alya?'}</span>,
        options: opts.map((x) => ({ id: x, body: <span className="opt-text">{who === 'teacher' ? `She's ${x}.` : `I'm ${x}.`}</span>, tr: FEEL_TR[x] })),
        answer: f,
        say: who === 'teacher' ? { voice: 'en' as const, text: `She's ${f}.` } : { voice: 'alya' as const, text: `I'm ${f}.` },
      }
    })
}
function magicRounds(): Round[] {
  return shuffle(SPELL).map((s) => ({
    key: 'magic-' + s.w,
    ask: { voice: 'en', text: s.w },
    options: [s.w, ...s.wrong].map((x) => ({ id: x, body: <span className="spell">{x}</span>, tr: x === s.w ? s.tr : undefined })),
    answer: s.w,
    say: { voice: 'en', text: s.w },
  }))
}

export const circusSteps: StepDef[] = [
  { name: 'Number balls', line: CT.balls, render: (done) => <Quiz rounds={ballRounds()} onDone={done} /> },
  { name: 'Read the number', line: CT.read, render: (done) => <Quiz rounds={readRounds()} onDone={done} /> },
  { name: 'Clown', line: CT.clown, render: (done) => <Quiz rounds={clownRounds()} onDone={done} /> },
  { name: 'Pet tricks', line: CT.pets, render: (done) => <Quiz rounds={shuffle(PREP_ROUNDS).slice(0, 5).map(prepRound)} onDone={done} /> },
  { name: 'Acrobats', line: CT.acro, render: (done) => <Quiz rounds={shuffle(FILL).slice(0, 5).map((f) => blankRound('acro-' + f.pre + f.post, f.pic, f.pre, f.be, f.post, f.tr))} onDone={done} /> },
  { name: 'Magic words', line: CT.magic, render: (done) => <Quiz rounds={magicRounds()} onDone={done} doneLabel="Finish" /> },
]

