import { Memory } from './games/Memory'
import { GT, ARE_YOU, FEELINGS, FEEL_TR, FT, HOW_TEACHER, IM, NO, SHE, YES, type Feeling } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, type Round } from '../components/Quiz'
import { img, pick, shuffle } from '../components/ui'
import type { StepDef } from './Section'

const Pic = ({ k, cls = 'pic' }: { k: string; cls?: string }) => <img className={cls} src={img(k)} alt="" draggable={false} />
const others = (f: Feeling, n: number) => shuffle(FEELINGS.filter((x) => x !== f)).slice(0, n)

function findRounds(): Round[] {
  return shuffle(FEELINGS).map((f) => ({
    key: 'find-' + f,
    ask: { voice: 'alya', text: IM[f].en },
    options: [f, ...others(f, 3)].map((x) => ({ id: x, body: <Pic k={'alya/' + x} cls="opt-pic" /> })),
    answer: f,
    say: { voice: 'alya', text: IM[f].en },
    layout: 'pics',
  }))
}
function askRounds(): Round[] {
  return shuffle(FEELINGS)
    .slice(0, 7)
    .map((shown, k) => {
      const yes = k % 2 === 0
      const asked = yes ? shown : pick(FEELINGS.filter((x) => x !== shown))
      return {
        key: 'ask-' + shown + asked,
        ask: { voice: 'en' as const, text: ARE_YOU[asked].en },
        visual: <Pic k={'alya/' + shown} cls="big-pic" />,
        caption: <span className="q-text">{ARE_YOU[asked].en}</span>,
        options: [
          { id: 'yes', body: <span className="opt-text">{YES.en}</span>, tr: YES.tr },
          { id: 'no', body: <span className="opt-text">{NO.en}</span>, tr: NO.tr },
        ],
        answer: yes ? 'yes' : 'no',
        say: { voice: 'alya' as const, text: yes ? YES.en : NO.en },
      }
    })
}
function teacherRounds(): Round[] {
  return shuffle(FEELINGS)
    .slice(0, 6)
    .map((f) => ({
      key: 'teacher-' + f,
      ask: { voice: 'en' as const, text: HOW_TEACHER.en },
      visual: <Pic k={'teacher/' + f} cls="big-pic" />,
      caption: <span className="q-text">{HOW_TEACHER.en}</span>,
      options: [f, ...others(f, 2)].map((x) => ({ id: x, body: <span className="opt-text">{SHE[x].en}</span>, tr: SHE[x].tr })),
      answer: f,
      say: { voice: 'en' as const, text: SHE[f].en },
    }))
}

export const feelingSteps: StepDef[] = [
  {
    name: 'Feelings',
    line: FT.learn,
    render: (done) => (
      <Deck
        onDone={done}
        cards={FEELINGS.map((f) => ({
          key: f,
          front: (
            <>
              <Pic k={'alya/' + f} cls="card-pic" />
              <span className="big-word">{f}</span>
            </>
          ),
          back: <span className="big-tr">{FEEL_TR[f]}</span>,
          say: [{ voice: 'en', text: f }],
          sayBack: [{ voice: 'tr', text: FEEL_TR[f] }],
        }))}
      />
    ),
  },
  { name: 'Curtains', line: GT.memory, render: (done) => <Memory onDone={done} /> },
  { name: 'Listen', line: FT.find, render: (done) => <Quiz rounds={findRounds()} onDone={done} /> },
  { name: 'Are you…?', line: FT.ask, render: (done) => <Quiz rounds={askRounds()} onDone={done} /> },
  { name: 'She’s…', line: FT.teacher, render: (done) => <Quiz rounds={teacherRounds()} onDone={done} doneLabel="Finish" /> },
]
