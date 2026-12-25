import {useEffect,useId,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {Play,Pause,ChevronDown,Check} from 'lucide-react'
import './recording-player.css'
const speeds=[.75,1,1.25,1.5,2]
const clock=(value:number)=>{const seconds=Math.floor(Number.isFinite(value)?Math.max(0,value):0);return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
export default function RecordingPlayer({src,seconds,label}:{src:string;seconds:number;label:string}){
 const media=useRef<HTMLAudioElement>(null),trigger=useRef<HTMLButtonElement>(null),menu=useRef<HTMLDivElement>(null)
 const id=useId(),[playing,setPlaying]=useState(false),[time,setTime]=useState(0),[duration,setDuration]=useState(seconds),[rate,setRate]=useState(1),[open,setOpen]=useState(false),[error,setError]=useState('')
 useEffect(()=>{
  const el=media.current
  const pauseOther=(event:Event)=>{if((event as CustomEvent<HTMLAudioElement>).detail!==el)el?.pause()}
  window.addEventListener('icy-recording-play',pauseOther)
  return()=>{el?.pause();window.removeEventListener('icy-recording-play',pauseOther)}
 },[src])
 useLayoutEffect(()=>{
  if(!open)return
  function place(){
   if(!trigger.current||!menu.current)return
   const rect=trigger.current.getBoundingClientRect(),width=176,height=menu.current.offsetHeight
   const below=innerHeight-rect.bottom
   menu.current.style.left=Math.max(12,Math.min(innerWidth-width-12,rect.right-width))+'px'
   menu.current.style.top=(below>height+16?rect.bottom+8:Math.max(12,rect.top-height-8))+'px'
  }
  place();menu.current?.querySelector<HTMLButtonElement>('[aria-checked=true]')?.focus({preventScroll:true})
  window.addEventListener('resize',place);window.addEventListener('scroll',place,true)
  return()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true)}
 },[open])
 async function toggle(){
  const el=media.current;if(!el)return
  if(!el.paused){el.pause();return}
  try{setError('');if(el.ended)el.currentTime=0;await el.play()}catch{setError('Не удалось воспроизвести запись. Попробуй ещё раз.')}
 }
 const maximum=Math.max(0,duration||seconds),progress=maximum?Math.min(100,time/maximum*100):0
 return <div className="recording-player-shell">
  <div className="recording-player" role="group" aria-label={label}>
   <audio ref={media} src={src} preload="metadata" onLoadedMetadata={event=>{const d=event.currentTarget.duration;if(Number.isFinite(d)&&d>0)setDuration(d)}} onDurationChange={event=>{const d=event.currentTarget.duration;if(Number.isFinite(d)&&d>0)setDuration(d)}} onTimeUpdate={event=>setTime(event.currentTarget.currentTime)} onPlay={event=>{setPlaying(true);window.dispatchEvent(new CustomEvent('icy-recording-play',{detail:event.currentTarget}))}} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onRateChange={event=>setRate(event.currentTarget.playbackRate)}/>
   <button type="button" className="recording-toggle" aria-label={playing?'Приостановить запись':'Воспроизвести запись'} onClick={toggle}>{playing?<Pause size={18} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}</button>
   <span className="recording-time">{clock(time)}<span> / {clock(maximum)}</span></span>
   <input className="recording-seek" type="range" min={0} max={maximum||1} step={.01} value={Math.min(time,maximum||1)} disabled={!maximum} aria-label="Позиция в записи" aria-valuetext={clock(time)+' из '+clock(maximum)} style={{'--recording-progress':progress+'%'} as CSSProperties} onKeyDown={event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const value=event.key==='Home'?0:event.key==='End'?maximum:Math.max(0,Math.min(maximum,time+(event.key==='ArrowRight'?5:-5)));if(media.current){try{media.current.currentTime=value;setTime(value)}catch{}}}}} onChange={event=>{const value=Number(event.target.value);if(media.current){try{media.current.currentTime=value;setTime(value)}catch{}}}}/>
   <button ref={trigger} type="button" className="recording-speed" popoverTarget={id} aria-haspopup="menu" aria-expanded={open} aria-label={'Скорость воспроизведения: '+rate+'×'}>{rate}×<ChevronDown size={13}/></button>
   <div ref={menu} id={id} popover="auto" role="menu" aria-label="Скорость воспроизведения" className="recording-speed-menu" onToggle={event=>setOpen(event.newState==='open')} onKeyDown={event=>{
    const buttons=Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('button')??[]),index=buttons.indexOf(document.activeElement as HTMLButtonElement)
    if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();buttons[event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus()}
    if(event.key==='Tab')menu.current?.hidePopover()
   }}><p>Скорость</p>{speeds.map(speed=><button type="button" role="menuitemradio" aria-checked={rate===speed} key={speed} onClick={()=>{if(media.current)media.current.playbackRate=speed;setRate(speed);menu.current?.hidePopover();trigger.current?.focus({preventScroll:true})}}><span>{speed}×{speed===1?' · Обычная':''}</span><Check size={15}/></button>)}</div>
  </div>
  {error&&<p role="alert" className="recording-error">{error}</p>}
 </div>
}
