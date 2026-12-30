import {useText} from '../../language'
import {useId,useLayoutEffect,useRef,useState} from 'react'
import {Check,ChevronDown,SlidersHorizontal} from 'lucide-react'
import {questionTypes,type QuestionType} from '../../lib/questionGroups'

const defaultOptions=[{value:'',title:'Все типы заданий',detail:'Полный тест'},...Object.entries(questionTypes).map(([value,label])=>{
  const [title,detail]=label.split(' — ')
  return {value,title,detail:detail[0].toUpperCase()+detail.slice(1)}
})]

export default function QuestionTypeMenu({value,onChange,options=defaultOptions,label="Тип заданий",caption="Практика Reading"}:{value?:string;onChange:(value:any)=>void;options?:{value:string;title:string;detail:string}[];label?:string;caption?:string}){
  const t=useText()
  const id=useId(),trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null)
  const [open,setOpen]=useState(false)
  const selected=options.find(option=>option.value===(value??''))!
  useLayoutEffect(()=>{
    if(!open)return
    function place(){
      const button=trigger.current,menu=panel.current
      if(!button||!menu)return
      const rect=button.getBoundingClientRect(),width=Math.min(440,window.innerWidth-24)
      const below=window.innerHeight-rect.bottom-12,above=rect.top-12
      const up=below<340&&above>below
      menu.style.width=width+'px'
      menu.style.maxHeight=Math.max(120,up?above-8:below-8)+'px'
      menu.style.left=Math.max(12,Math.min(rect.left,window.innerWidth-width-12))+'px'
      menu.style.top=(up?Math.max(12,rect.top-menu.offsetHeight-8):rect.bottom+8)+'px'
      menu.style.transformOrigin=up?'left bottom':'left top'
    }
    place()
    panel.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus({preventScroll:true})
    window.addEventListener('resize',place);window.addEventListener('scroll',place,true)
    return()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true)}
  },[open])
  return <div className="question-practice-filter">
    <button ref={trigger} className="question-type-trigger" popoverTarget={id} aria-haspopup="menu" aria-expanded={open} aria-controls={id} aria-label={t(label)+': '+t(selected.title)}>
      <SlidersHorizontal size={18}/><span>{t(selected.title)}</span><ChevronDown size={17} className="question-type-chevron"/>
    </button>
    <div ref={panel} id={id} popover="auto" role="menu" aria-label={t(label)} className="question-type-menu" onToggle={event=>setOpen(event.newState==='open')} onKeyDown={event=>{
      const buttons=Array.from(panel.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')??[])
      const index=buttons.indexOf(document.activeElement as HTMLButtonElement)
      const key=event.key
      if(['ArrowDown','ArrowUp','Home','End'].includes(key)){
        event.preventDefault()
        buttons[key==='Home'?0:key==='End'?buttons.length-1:(index+(key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus()
      }
      if(key==='Tab')panel.current?.hidePopover()
    }}>
      <p className="question-type-caption">{t(caption)}</p>
      {options.map(option=><button type="button" role="menuitemradio" aria-checked={option.value===(value??'')} key={option.value} onClick={()=>{
        onChange((option.value||undefined) as QuestionType|undefined);panel.current?.hidePopover();trigger.current?.focus({preventScroll:true})
      }}><span><strong>{t(option.title)}</strong><small>{t(option.detail)}</small></span><Check size={19} aria-hidden="true"/></button>)}
    </div>
  </div>
}
