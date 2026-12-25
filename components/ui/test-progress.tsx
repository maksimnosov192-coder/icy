import {type CSSProperties,type ReactNode} from 'react'
import GlassSelection from './glass-selection'
import './test-progress.css'

type Step = {id:number;label:string;detail?:string;completed?:boolean}
type Props = {
  steps:Step[]
  active:number
  label:string
  onSelect:(id:number)=>void
  language?:'ru'|'en'
  leading?:ReactNode
  trailing?:ReactNode
}

export default function TestProgress({steps,active,label,onSelect,leading,trailing}:Props){
  return <div className={'test-progress-toolbar compact-test-toolbar'+(leading?' has-question-list':'')}>
    {leading}
    <div className="test-progress-controls">
      <div className="test-progress part-segments" role="group" aria-label={label} style={{'--step-count':steps.length} as CSSProperties}>
        <GlassSelection value={active} selector="button[aria-current=step]"/>
        {steps.map(step=><button key={step.id} type="button" aria-label={step.label+(step.detail?' · '+step.detail:'')+(step.completed?' — часть заполнена':'')} aria-current={step.id===active?'step':undefined} data-completed={step.completed||undefined} onClick={()=>onSelect(step.id)}>
          <span className="test-progress-label">{step.label}</span>
          {step.detail&&<small>{step.detail}</small>}
        </button>)}
      </div>
    </div>
    {trailing}
  </div>
}
