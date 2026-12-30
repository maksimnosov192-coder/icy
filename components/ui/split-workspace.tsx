import {useLayoutEffect,useRef,type ReactNode} from 'react'
import {useText} from '../../language'

type Props={children:[ReactNode,ReactNode];className:string;storageKey:string;disabled?:boolean;mobilePane?:string;writingPane?:string;language?:'ru'|'en';resetKey?:number}
/** Direct pointer tracking avoids rendering the document on every drag frame. */
export default function SplitWorkspace({children,className,storageKey,disabled=false,mobilePane,writingPane,language='ru',resetKey}:Props){
  const t=useText()
  const root=useRef<HTMLDivElement>(null),handle=useRef<HTMLDivElement>(null)
  const ratio=useRef(.5),drag=useRef<{id:number;offset:number}|null>(null)
  const limits=()=>{
    const width=Math.max(1,(root.current?.getBoundingClientRect().width??0)-24)
    const min=Math.min(.45,Math.max(.25,280/width))
    return {min,max:1-min,width}
  }
  function paint(value:number){
    const el=root.current,grip=handle.current
    if(!el||!grip||disabled||!matchMedia('(min-width:761px)').matches)return
    const {min,max}=limits()
    ratio.current=Math.min(max,Math.max(min,value))
    el.style.gridTemplateColumns=`minmax(0,${ratio.current}fr) 24px minmax(0,${1-ratio.current}fr)`
    const percent=Math.round(ratio.current*100)
    grip.setAttribute('aria-valuenow',String(percent))
    grip.setAttribute('aria-valuemin',String(Math.ceil(min*100)))
    grip.setAttribute('aria-valuemax',String(Math.floor(max*100)))
    grip.setAttribute('aria-valuetext',language==='en'?`Task ${percent}%, answer ${100-percent}%`:`${t('Текст')} ${percent}%, ${t('Вопросы').toLowerCase()} ${100-percent}%`)
  }
  function save(){try{localStorage.setItem(storageKey,String(ratio.current))}catch{}}
  useLayoutEffect(()=>{
    if(disabled)return
    try{const saved=Number(localStorage.getItem(storageKey));ratio.current=Number.isFinite(saved)&&saved>=.25&&saved<=.75?saved:.5}catch{}
    paint(ratio.current)
    const el=root.current
    if(!el)return
    const observer=new ResizeObserver(()=>{if(matchMedia('(min-width:761px)').matches)paint(ratio.current)})
    observer.observe(el)
    return()=>observer.disconnect()
  },[storageKey,disabled])
  useLayoutEffect(()=>{
    root.current?.querySelectorAll('section').forEach(section=>{section.scrollTop=0})
  },[resetKey])
  const stop=()=>{drag.current=null;root.current?.removeAttribute('data-resizing');save()}
  return <div ref={root} className={className+(!disabled?' split-workspace':'')} data-mobile-pane={mobilePane} data-pane={writingPane}>
    {children[0]}
    {!disabled&&<div ref={handle} className="workspace-divider" role="separator" tabIndex={0} aria-orientation="vertical" aria-label={language==='en'?'Resize task and answer':t('Изменить ширину текста и вопросов')} aria-valuemin={25} aria-valuemax={75} aria-valuenow={50} title={language==='en'?'Drag to resize · double-click to centre':t('Потяни, чтобы изменить ширину · двойной клик — поровну')} onPointerDown={event=>{
      if(event.button!==0)return
      event.preventDefault();event.currentTarget.focus({preventScroll:true})
      const rect=event.currentTarget.getBoundingClientRect()
      drag.current={id:event.pointerId,offset:event.clientX-(rect.left+rect.width/2)}
      root.current?.setAttribute('data-resizing','true');event.currentTarget.setPointerCapture(event.pointerId)
    }} onPointerMove={event=>{
      if(drag.current?.id!==event.pointerId||!root.current)return
      const rect=root.current.getBoundingClientRect(),{width}=limits()
      paint((event.clientX-drag.current.offset-rect.left-12)/width)
    }} onPointerUp={event=>{
      if(drag.current?.id!==event.pointerId)return
      stop();if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId)
    }} onPointerCancel={stop} onLostPointerCapture={()=>{if(drag.current)stop()}} onDoubleClick={()=>{paint(.5);save()}} onKeyDown={event=>{
      if(!['ArrowLeft','ArrowRight','Home','End','Enter'].includes(event.key))return
      event.preventDefault()
      const {min,max}=limits(),step=event.shiftKey?.1:.02
      paint(event.key==='Home'?min:event.key==='End'?max:event.key==='Enter'?.5:ratio.current+(event.key==='ArrowRight'?step:-step));save()
    }}><span aria-hidden="true"/></div>}
    {children[1]}
  </div>
}
