import { useMemo, useState } from 'react'
import { Check, MessageSquareText, RotateCcw, Turtle, Volume2 } from 'lucide-react'
import { GT, WORDS, WT } from '../content'
import { Balloons } from './games/Balloons'
import { play, sfx } from '../audio'
import { Deck } from '../components/Deck'
import { Foot, shuffle } from '../components/ui'
import { Board } from '../write/Board'
import { right } from '../game'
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
          front: <span className="big-word">{w.w}</span>,
          back: <span className="big-tr">{w.tr}</span>,
          say: [{ voice: 'en', text: w.w }],
          sayBack: [{ voice: 'tr', text: w.tr }],
        }))}
      />
    ),
  },
  { name: 'Letter balloons', line: GT.balloons, render: (done) => <Balloons onDone={done} /> },
  { name: 'Write', line: WT.write, render: (done) => <Write onDone={done} /> },
]

/**
 * Hear the word, write it on the board, press Check: the right spelling appears under the board and the
 * child decides herself whether she wrote it right. The computer does not judge her handwriting.
 */
function Write({ onDone }: { onDone: () => void }) {
  const order = useMemo(() => shuffle(WORDS), [])
  const [i, setI] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<'write' | 'check' | 'right'>('write')
  const [score, setScore] = useState<('ok' | 'again')[]>([])
  const w = order[i]
  const next = () => {
    setScore((s) => [...s, attempt === 0 ? 'ok' : 'again'])
    setState('write')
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
        </div>
        <Board key={w.w + attempt} word={w.w} locked={state !== 'write'} glow={state === 'right'} />
        <div className="self-check">
          {state === 'write' ? (
            <button className="btn btn-teal big-btn" onClick={() => (setState('check'), play('en', w.w))}>
              <Check size={30} strokeWidth={3} /> Check
            </button>
          ) : (
            <>
              {state === 'check' && (
                <button className="btn btn-orange self-btn" onClick={() => (sfx('pop'), setAttempt(attempt + 1), setState('write'))}>
                  <RotateCcw size={26} /> Yanlış yazdım, tekrar yazacağım
                </button>
              )}
              <div className={'right-word' + (state === 'right' ? ' glow' : '')} data-testid="answer">
                {w.w}
              </div>
              {state === 'check' && (
                <button className="btn btn-teal self-btn" onClick={() => (right(), setState('right'))}>
                  <Check size={26} strokeWidth={3} /> Doğru yazdım
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <Foot
        left={
          <span className="dots">
            {order.map((x, k) => (
              <span key={x.w} className={'dot' + (k < i ? (score[k] === 'ok' ? ' done' : ' half') : k === i ? ' now' : '')} />
            ))}
          </span>
        }
        ready={state === 'right'}
        next={next}
        nextLabel={i + 1 < order.length ? 'Next word' : 'Finish'}
      />
    </>
  )
}
