import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Check, Volume2 } from 'lucide-react'
import { play, playBoth, sfx } from '../audio'
import { PRAISE, type Line, type Voice } from '../content'
import { Choice, Foot, pick, shuffle, type Mark } from './ui'

export interface Round {
  key: string
  /** what is asked (spoken when the round opens) */
  ask?: { voice: Voice; text: string }
  /** big picture or scene above the answers */
  visual?: ReactNode
  /** text under the picture, e.g. "The lizard is ___ the bag." */
  caption?: ReactNode
  options: { id: string; body: ReactNode }[]
  answer: string
  /** said after the right answer (the whole sentence), with its Turkish written */
  after?: Line & { voice?: Voice; say?: string }
  layout?: 'pics' | 'words'
}

/**
 * One question at a time. Right: green at once, the full sentence is said and shown, the Next button is
 * ready immediately (no waiting). Wrong: red + shake; after two wrong answers the right one glows.
 */
export function Quiz({ rounds: given, onDone, doneLabel = 'Next' }: { rounds: Round[]; onDone: () => void; doneLabel?: string }) {
  // made once: a new shuffle on every repaint would swap the question under the child's finger
  const [rounds] = useState(given)
  const [i, setI] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [right, setRight] = useState(false)
  const r = rounds[i]
  const opts = useMemo(() => shuffle(r.options), [r.key])
  useEffect(() => {
    setWrong([])
    setRight(false)
    if (r.ask) {
      const t = setTimeout(() => play(r.ask!.voice, r.ask!.text), 150)
      return () => clearTimeout(t)
    }
  }, [r.key])

  function choose(id: string) {
    if (right) return
    if (id === r.answer) {
      setRight(true)
      sfx('good')
      if (r.after) play(r.after.voice ?? 'en', r.after.say ?? r.after.en)
      else play('en', pick(PRAISE))
    } else {
      sfx('bad')
      setWrong((w) => [...w, id])
    }
  }
  const markOf = (id: string): Mark => (right ? (id === r.answer ? 'right' : 'dim') : wrong.includes(id) ? 'wrong' : wrong.length >= 2 && id === r.answer ? 'show' : 'idle')
  return (
    <>
      <div className="body quiz">
        {r.visual && <div className="quiz-visual">{r.visual}</div>}
        <div className="quiz-side">
          {r.ask && (
            <button className="btn btn-sun ask-btn" onClick={() => play(r.ask!.voice, r.ask!.text)} aria-label="Listen again">
              <Volume2 size={30} /> {r.layout === 'pics' && !r.visual ? '' : r.ask.text}
            </button>
          )}
          {r.caption && <div className="caption">{r.caption}</div>}
          <div className={'options ' + (r.layout ?? 'words')}>
            {opts.map((o) => (
              <Choice key={o.id} mark={markOf(o.id)} onClick={() => choose(o.id)}>
                {o.body}
                {markOf(o.id) === 'right' && (
                  <span className="tick-mark">
                    <Check size={26} strokeWidth={4} />
                  </span>
                )}
              </Choice>
            ))}
          </div>
          {right && r.after && (
            <button className="after" onClick={() => (r.after!.voice ? play(r.after!.voice, r.after!.say ?? r.after!.en) : playBoth(r.after!.en, r.after!.tr))}>
              <span className="after-en">{r.after.en}</span>
              <span className="after-tr">{r.after.tr}</span>
            </button>
          )}
        </div>
      </div>
      <Foot
        left={
          <span className="dots">
            {rounds.map((x, k) => (
              <span key={x.key} className={'dot' + (k < i || (k === i && right) ? ' done' : k === i ? ' now' : '')} />
            ))}
          </span>
        }
        ready={right}
        next={() => (i + 1 < rounds.length ? setI(i + 1) : onDone())}
        nextLabel={i + 1 < rounds.length ? 'Next' : doneLabel}
      />
    </>
  )
}
