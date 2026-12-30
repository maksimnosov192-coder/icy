import {useText} from './language'
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react'
import {Headphones} from 'lucide-react'
import './listening-exam-audio.css'
export type ExamAudioHandle={start:()=>Promise<boolean>}
export default forwardRef<ExamAudioHandle,{test:number;storageKey:string;active:boolean}>(function ListeningExamAudio({test,storageKey,active},ref){
 const t=useText()
 const audio=useRef<HTMLAudioElement>(null)
 const [status,setStatus]=useState<'ready'|'playing'|'ended'|'error'>('ready')
 useImperativeHandle(ref,()=>({start:async()=>{
  const el=audio.current;if(!el)return false
  try{el.currentTime=0;try{localStorage.removeItem(storageKey)}catch{}await el.play();setStatus('playing');return true}catch{setStatus('error');return false}
 }}),[storageKey])
 useEffect(()=>{audio.current?.setAttribute('disableremoteplayback','');if(!active)audio.current?.pause();else if(audio.current?.paused)void audio.current.play().catch(()=>setStatus('error'))},[active])
 useEffect(()=>{const el=audio.current;return()=>{el?.pause()}},[])
 return <div className={'listening-exam-audio'+(active?' is-active':'')}>
  <audio ref={audio} preload="auto" controlsList="nodownload noplaybackrate noremoteplayback" src={`./listening/test${test}-full.mp3`}
   onLoadedMetadata={event=>{let position=0;try{position=Number(localStorage.getItem(storageKey))||0}catch{}const el=event.currentTarget;if(Number.isFinite(position)&&position>0)el.currentTime=Math.min(position,el.duration||0)}}
   onTimeUpdate={event=>{try{localStorage.setItem(storageKey,String(event.currentTarget.currentTime))}catch{}}}
   onPlaying={()=>setStatus('playing')} onEnded={()=>setStatus('ended')} onError={()=>setStatus('error')}/>
  {(active||status==='error')&&<p role="status"><Headphones size={17} aria-hidden="true"/>{status==='error'?t("Не удалось запустить аудио. Нажми кнопку, чтобы продолжить."):status==='ended'?t("Запись завершена. Проверь ответы."):status==='playing'?t("Аудио воспроизводится"):t("Подключаем аудио…")}</p>}{active&&status!=='playing'&&status!=='ended'&&<button type="button" onClick={()=>void audio.current?.play().then(()=>setStatus('playing')).catch(()=>setStatus('error'))}>{t("Воспроизвести аудио")}</button>}
 </div>
})
