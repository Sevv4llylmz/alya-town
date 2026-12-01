import { useMemo, useState } from 'react'
import { Turtle, Volume2, MessageSquareText } from 'lucide-react'
import { WORDS, WT } from '../content'
import { play, sfx } from '../audio'
import { Deck } from '../components/Deck'
import { Foot, shuffle } from '../components/ui'
import { Board } from '../write/Board'
import type { CheckResult } from '../write/check'
import type { StepDef } from './Section'

export const wordSteps: StepDef[] = [
  {
    name: 'Cards',
    line: WT.cards,
    render: (done) => (
      <Deck
        onDone={done}
        cards={WORDS.map((w) => ({
          key: w.w,
          front: (
            <>
              <span className="big-word">{w.w}</span>
              <span className="card-sentence">{w.ex.en}</span>
            </>
          ),
          back: (
            <>
              <span className="big-tr">{w.tr}</span>
              <span className="card-sentence tr-s">{w.ex.tr}</span>
              <span className="small-en">{w.w}</span>
            </>
          ),
          say: [{ voice: 'en', text: w.w }, { voice: 'alya', text: w.ex.en }],
          sayBack: [{ voice: 'tr', text: w.tr }, { voice: 'tr', text: w.ex.tr }],
        }))}
      />
    ),
  },
  { name: 'Write', line: WT.write, render: (done) => <Write onDone={done} /> },
]

/** hear the word, write it on the board, see the colours */
function Write({ onDone }: { onDone: () => void }) {
  const order = useMemo(() => shuffle(WORDS), [])
  const [i, setI] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [res, setRes] = useState<CheckResult | null>(null)
  const [score, setScore] = useState<boolean[]>([])
  const w = order[i]
  const next = () => {
    setScore((s) => [...s, !!res?.allRight && attempt === 0])
    setRes(null)
    setAttempt(0)
    if (i + 1 < order.length) {
      setI(i + 1)
      setTimeout(() => play('en', order[i + 1].w), 200)
    } else onDone()
  }
  return (
    <>
      <div className="body write-body">
        <div className="write-listen">
          <button className="btn btn-sun listen-big" aria-label="Listen" onClick={() => play('en', w.w)}>
            <Volume2 size={40} />
          </button>
          <button className="btn btn-mint" aria-label="Listen slowly" onClick={() => play('slow', w.w)}>
            <Turtle size={30} />
          </button>
          <button className="btn btn-lav" aria-label="Hear it in a sentence" onClick={() => play('alya', w.ex.en)}>
            <MessageSquareText size={28} /> Cümlede dinle
          </button>
          {res && (
            <span className={'verdict ' + (res.allRight ? 'ok' : 'fix')}>
              {res.allRight ? '✓ Every letter is right! · Bütün harfler doğru!' : 'Yeşil doğru · kırmızı yanlış · turuncu eksik harf'}
            </span>
          )}
        </div>
        <Board
          key={w.w}
          word={w.w}
          attempt={attempt}
          onResult={(r) => {
            setRes(r)
            sfx(r.allRight ? 'star' : 'bad')
            if (r.allRight) play('en', w.w)
          }}
        />
      </div>
      <Foot
        left={
          <span className="dots">
            {order.map((x, k) => (
              <span key={x.w} className={'dot' + (k < i ? (score[k] ? ' done' : ' half') : k === i ? ' now' : '')} />
            ))}
          </span>
        }
        again={res && !res.allRight ? () => (setRes(null), setAttempt(attempt + 1)) : undefined}
        ready={!!res}
        next={next}
        nextLabel={i + 1 < order.length ? 'Next word' : 'Finish'}
      />
    </>
  )
}
