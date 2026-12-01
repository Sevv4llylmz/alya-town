import { useState, type ReactNode } from 'react'
import { SECTIONS, type Line, type SectionId } from '../content'
import { Bg, Header, Steps, useSaved } from '../components/ui'
import { stop } from '../audio'

export interface StepDef {
  name: string
  line: Line
  render: (done: () => void) => ReactNode
}

/** a place on the map: background, teacher on top, step bar, then the steps one after another */
export function Section({ id, steps, back, finish }: { id: SectionId; steps: StepDef[]; back: () => void; finish: () => void }) {
  const meta = SECTIONS.find((s) => s.id === id)!
  const [saved, setSaved] = useSaved<number>('step-' + id, 0)
  const [at, setAt] = useState(Math.min(saved, steps.length - 1))
  const step = steps[at]
  const go = (k: number) => {
    stop()
    setAt(k)
    setSaved(k)
  }
  return (
    <div className="screen">
      <Bg name={meta.bg} />
      <Header line={step.line} back={back} n={meta.n} title={`${meta.en} · ${meta.tr}`} />
      <Steps names={steps.map((s) => s.name)} at={at} onPick={go} />
      <div className="step-area" key={at}>
        {step.render(() => {
          if (at + 1 < steps.length) go(at + 1)
          else {
            setSaved(0)
            finish()
          }
        })}
      </div>
    </div>
  )
}
