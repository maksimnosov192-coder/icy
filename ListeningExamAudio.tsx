import {useText} from './language'
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react'
import {Headphones} from 'lucide-react'
import './listening-exam-audio.css'
export type ExamAudioHandle={start:()=>Promise<boolean>}
export default forwardRef<ExamAudioHandle,{test:number;sources?:string[];storageKey:string;active:boolean}>(function ListeningExamAudio({test,sources,storageKey,active},ref){
 const t=useText()
 const audio=useRef<HTMLAudioElement>(null),index=useRef(0)
 const firstSource=sources?.[0]??`./listening/test${test}-full.mp3`
 const [status,setStatus]=useState<'ready'|'playing'|'ended'|'error'>('ready')
 useImperativeHandle(ref,()=>({start:async()=>{
  const el=audio.current;if(!el)return false
  try{if(index.current!==0){index.current=0;el.src=firstSource;el.load()}el.currentTime=0;try{localStorage.removeItem(storageKey)}catch{}await el.play();setStatus('playing');return true}catch{setStatus('error');return false}
 }}),[storageKey,firstSource])
 useEffect(()=>{audio.current?.setAttribute('disableremoteplayback','');if(!active)audio.current?.pause();else if(audio.current?.paused)void audio.current.play().catch(()=>setStatus('error'))},[active])
 useEffect(()=>{const el=audio.current;return()=>{el?.pause()}},[])
 return <div className={'listening-exam-audio'+(active?' is-active':'')}>
  <audio ref={audio} preload="auto" controlsList="nodownload noplaybackrate noremoteplayback" src={firstSource}
   onPlaying={()=>setStatus('playing')} onEnded={event=>{const el=event.currentTarget;if(active&&sources&&index.current+1<sources.length){index.current++;setStatus('ready');el.src=sources[index.current];el.load();void el.play().then(()=>setStatus('playing')).catch(()=>setStatus('error'))}else setStatus('ended')}} onError={()=>setStatus('error')}/>
  {(active||status==='error')&&<p role="status"><Headphones size={17} aria-hidden="true"/>{status==='error'?t("Не удалось запустить аудио. Нажми кнопку, чтобы продолжить."):status==='ended'?t("Запись завершена. Проверь ответы."):status==='playing'?t("Аудио воспроизводится"):t("Подключаем аудио…")}</p>}{active&&status!=='playing'&&status!=='ended'&&<button type="button" onClick={()=>void audio.current?.play().then(()=>setStatus('playing')).catch(()=>setStatus('error'))}>{t("Воспроизвести аудио")}</button>}
 </div>
})

