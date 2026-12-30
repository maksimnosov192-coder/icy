import {useText} from './language'
import RecordingPlayer from "./components/ui/recording-player"
import TestProgress from './components/ui/test-progress'
import {useTestSession} from './TestSessionGuard'
import mascot from "./graduate-mascot.json"
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Mic,Square,Download} from 'lucide-react'
import newData from './speaking-data-new.json'
import data3 from './speaking-data-3.json'
import data4 from './speaking-data-4.json'
import TestWords from './TestWords'
import './reading.css'
import './speaking.css'
type Clip={id:string;blob:Blob;seconds:number}
function db():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open('icy-speaking-recordings',1);r.onupgradeneeded=()=>r.result.createObjectStore('clips',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function putClip(clip:Clip){const d=await db();await new Promise<void>((resolve,reject)=>{const t=d.transaction('clips','readwrite');t.objectStore('clips').put(clip);t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error)});d.close();window.dispatchEvent(new CustomEvent('icy-speaking-clips-updated',{detail:clip.id}))}
async function getClip(id:string){const d=await db();const c=await new Promise<Clip|undefined>((resolve,reject)=>{const q=d.transaction('clips').objectStore('clips').get(id);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});d.close();return c}
function clipName(id: string, mime: string) {
 const subtype = mime.split(';')[0]
 const extension = subtype === 'audio/mp4' ? 'm4a' : subtype === 'audio/ogg' ? 'ogg' : 'webm'
 return id + '.' + extension
}
function DownloadableClip({id,label,question}:{id:string;label:string;question:string}) {
 const t=useText()
 const [file,setFile]=useState<{url:string;name:string;seconds:number}|null>(null)
 const [loading,setLoading]=useState(true),[error,setError]=useState(false)
 useEffect(()=>{
  let stopped=false,url='',generation=0
  async function load(){
   const version=++generation
   try{
    const clip=await getClip(id)
    if(stopped||version!==generation)return
    if(url)URL.revokeObjectURL(url)
    url=clip?URL.createObjectURL(clip.blob):''
    setFile(clip?{url,name:clipName(id,clip.blob.type),seconds:clip.seconds}:null)
    setError(false)
   }catch{if(!stopped)setError(true)}finally{if(!stopped)setLoading(false)}
  }
  const refresh=(event:Event)=>{if((event as CustomEvent<string>).detail===id)void load()}
  window.addEventListener('icy-speaking-clips-updated',refresh);void load()
  return()=>{stopped=true;window.removeEventListener('icy-speaking-clips-updated',refresh);if(url)URL.revokeObjectURL(url)}
 },[id])
 return <li className="speaking-answer-recording">
  <div className="speaking-answer-heading"><strong>{label}</strong>{file&&<span>{Math.floor(file.seconds/60)}:{String(file.seconds%60).padStart(2,'0')}</span>}</div>
  <p lang="en">{question}</p>
  {file?<div className="speaking-answer-media"><RecordingPlayer src={file.url} seconds={file.seconds} label={'Запись: '+label}/><a href={file.url} download={file.name}><Download size={16}/>{t("Скачать запись")}</a></div>:<small role="status">{loading?t("Загружаем запись…"):error?t("Не удалось загрузить запись. Попробуй открыть результат ещё раз."):t("Ответ не записан")}</small>}
 </li>
}
function CompanionVideo(){
 const video=useRef<HTMLVideoElement>(null)
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const update=()=>{if(reduced.matches)video.current?.pause();else void video.current?.play().catch(()=>{})}
  update();reduced.addEventListener('change',update);return()=>reduced.removeEventListener('change',update)
 },[])
 return failed?<img src={mascot.image} alt="Айси"/>:<video ref={video} src="./icy-video/graduate.mp4" poster={mascot.image} muted loop playsInline preload="auto" onError={()=>setFailed(true)} aria-label="Айси слушает тебя"/>
}
function PreparationTimer({disabled}:{disabled:boolean}){
 const t=useText()
 const [deadline,setDeadline]=useState(0),[now,setNow]=useState(Date.now)
 useEffect(()=>{if(!deadline)return;const tick=()=>setNow(Date.now());tick();const id=setInterval(tick,250);return()=>clearInterval(id)},[deadline])
 const seconds=deadline?Math.max(0,Math.ceil((deadline-now)/1000)):60
 return <div className="speaking-prep">{deadline?<span role="timer" aria-label={t("Время подготовки")}>{seconds?String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'):t("Время подготовки вышло")}</span>:<span>1:00</span>}<button disabled={disabled} onClick={()=>{setNow(Date.now());setDeadline(Date.now()+60000)}}>{deadline?t("Начать подготовку заново"):t("Таймер подготовки")}</button></div>
}
function Recorder({id,onRecording}:{id:string;onRecording:(active:boolean)=>void}){
 const t=useText()
 const [recording,setRecording]=useState(false),[busy,setBusy]=useState(false),[seconds,setSeconds]=useState(0),[url,setUrl]=useState(''),[error,setError]=useState('')
 const canvas=useRef<HTMLCanvasElement>(null),context=useRef<AudioContext|null>(null),frame=useRef(0),pending=useRef(false)
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),alive=useRef(true),started=useRef(0),objectUrl=useRef('')
 function stop(){if(recorder.current?.state==='recording')recorder.current.stop()}
 function stopMeter(){cancelAnimationFrame(frame.current);if(context.current){void context.current.close().catch(()=>{});context.current=null}}
 function meter(source:MediaStream){
  try{const c=new AudioContext();context.current=c;void c.resume();const analyser=c.createAnalyser();analyser.fftSize=1024;c.createMediaStreamSource(source).connect(analyser);const values=new Uint8Array(analyser.fftSize)
   const draw=()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;analyser.getByteFrequencyData(values);ctx.clearRect(0,0,el.width,el.height);ctx.lineWidth=4;ctx.strokeStyle='#6b8ebd';ctx.lineCap='round';for(let bar=0;bar<31;bar++){const lo=Math.floor(bar*7),hi=lo+7;let total=0;for(let i=lo;i<hi;i++)total+=values[i];const amp=total/7/255;const height=4+amp*(el.height-10);const x=8+bar*(el.width-16)/30;ctx.beginPath();ctx.moveTo(x,el.height/2-height/2);ctx.lineTo(x,el.height/2+height/2);ctx.stroke();}frame.current=requestAnimationFrame(draw)};frame.current=requestAnimationFrame(draw)
  }catch{setError('Запись работает, но отображение звуковой волны недоступно.')}
 }
 useEffect(()=>{onRecording(recording);return()=>onRecording(false)},[recording,onRecording])
 function show(clip:Clip){if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);objectUrl.current=URL.createObjectURL(clip.blob);setUrl(objectUrl.current);setSeconds(clip.seconds)}
 useEffect(()=>{alive.current=true;getClip(id).then(c=>{if(c&&alive.current){show(c)}}).catch(()=>{});return()=>{alive.current=false;stopMeter();if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());if(objectUrl.current)URL.revokeObjectURL(objectUrl.current)}},[id])
 useEffect(()=>{if(!recording)return;const t=setInterval(()=>setSeconds(Math.floor((Date.now()-started.current)/1000)),250);return()=>clearInterval(t)},[recording])
 async function start(){
  if(pending.current||recorder.current?.state==='recording')return;pending.current=true;setError('');setBusy(true)
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('В этом режиме запись недоступна. Открой сайт через localhost или HTTPS в современном браузере.')
   const s=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive.current){s.getTracks().forEach(t=>t.stop());return}stream.current=s
   const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t))
   const r=new MediaRecorder(s,mime?{mimeType:mime}:undefined),chunks:Blob[]=[];recorder.current=r
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   r.onstop=async()=>{stopMeter();s.getTracks().forEach(t=>t.stop());const clip={id,blob:new Blob(chunks,{type:r.mimeType||'audio/webm'}),seconds:Math.max(1,Math.round((Date.now()-started.current)/1000))};if(alive.current){setRecording(false);if(!clip.blob.size){setError('Запись пуста. Попробуй ещё раз.');return}show(clip)}try{if(clip.blob.size)await putClip(clip);}catch{if(alive.current)setError('Не удалось сохранить запись в браузере. Она доступна для прослушивания, пока открыт этот вопрос.')}}
   r.onerror=()=>{stopMeter();s.getTracks().forEach(t=>t.stop());if(alive.current){setRecording(false);setError('Ошибка записи. Проверь микрофон и попробуй снова.')}}
   started.current=Date.now();r.start();setSeconds(0);setRecording(true);meter(s)
  }catch(e){stream.current?.getTracks().forEach(t=>t.stop());setError(e instanceof DOMException?(e.name==='NotAllowedError'||e.name==='SecurityError'?t("Нет доступа к микрофону. Разреши его в настройках браузера и попробуй снова."):e.name==='NotFoundError'||e.name==='DevicesNotFoundError'?t("Микрофон не найден. Подключи его и попробуй снова."):e.name==='NotReadableError'||e.name==='TrackStartError'?t("Микрофон занят или недоступен. Закрой другие приложения и попробуй снова."):t("Не удалось запустить микрофон. Проверь разрешения и попробуй снова.")):t("Запись недоступна. Проверь микрофон и открой сайт в современном браузере через HTTPS."))}finally{pending.current=false;if(alive.current)setBusy(false)}
 }
 return <div className="speaking-recorder voice-conversation" data-recording={recording}>
  <div className="speaking-companion"><CompanionVideo/><p role="status">{busy?t("Подключаем микрофон…"):recording?t("Слушаю тебя"):url?t("Ответ записан"):t("Айси готов слушать")}</p></div>
  <div className="voice-wave"><canvas ref={canvas} width={600} height={72} aria-label="Звуковая волна микрофона"/><span role="timer">{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</span></div>
  <div className="voice-controls">{!recording?<button className="voice-action voice-mic" disabled={busy} onClick={start}><Mic size={19}/>{busy?t("Подключаем…"):url?t("Записать ещё раз"):t("Начать разговор")}</button>:<button className="voice-action voice-stop" onClick={stop}><Square size={15} fill="currentColor"/>{t("Остановить запись")}</button>}</div>
  {error&&<p role="alert">{error}</p>}{url&&!recording&&<div className="voice-playback"><RecordingPlayer src={url} seconds={seconds} label="Прослушать свой ответ"/></div>}
 </div>

}
export default function Speaking({test,back,year=21}:{test:number;back:()=>void;year?:number}){
 const t=useText()
 const data=(newData as Record<string,string[][]>)[year+'-'+test] || (test===3?data3:data4)
 const sessionKey='icy-speaking-session-'+year+'-'+test
 const [session,setSession]=useState(()=>{try{const value=JSON.parse(localStorage.getItem(sessionKey)||'null');if(value&&typeof value.started==='boolean')return {started:value.started,finished:!!value.finished,recordingId:typeof value.recordingId==='string'?value.recordingId:''}}catch{}return {started:false,finished:false,recordingId:''}})
 const {started,finished}=session
 const answerId=(partIndex:number,questionIndex:number)=>'icy-speaking-'+year+'-'+test+'-part-'+(partIndex+1)+'-question-'+(questionIndex+1)+(session.recordingId?'-'+session.recordingId:'')
 const savedPosition=()=>{try{const p=JSON.parse(localStorage.getItem(sessionKey+'-position')||'null');if(p&&Number.isInteger(p.part)&&Number.isInteger(p.q)&&data[p.part]?.[p.q])return p}catch{}return {part:0,q:0}}
 const [part,choose]=useState(()=>savedPosition().part),[q,select]=useState(()=>savedPosition().q),[activeVoice,setActiveVoice]=useState(false)
 useLayoutEffect(()=>{try{localStorage.setItem(sessionKey,JSON.stringify(session));localStorage.setItem(sessionKey+'-position',JSON.stringify({part,q}))}catch{}},[session,sessionKey,part,q])
 const complete=()=>{const saved={...session,started:true,finished:true};try{localStorage.setItem(sessionKey,JSON.stringify(saved))}catch{}setSession(saved)}
 const guard=useTestSession(started&&!finished,'Speaking Test '+test,complete)
 return <main className={"desk reading speaking"+(started?" test-session":"")} data-voice-active={activeVoice}><header><button disabled={activeVoice} onClick={()=>guard.exit(back)}>← {t("К тестам")}</button><h1>Cambridge IELTS {year} · Speaking Test {test}</h1>{started&&!finished&&<button className="test-submit-top" disabled={activeVoice} onClick={guard.finish}>{t("Завершить тест")}</button>}</header>{!started?<section className="reading-start"><small>ACADEMIC SPEAKING</small><h1>Speaking Test {test}</h1><p>{t("3 части")} · {data.reduce((sum,questions)=>sum+questions.length,0)} {t("вопросов")}</p><p>{t("Нажми «Начать разговор» и ответь на вопрос вслух. Когда закончишь, останови запись. При первом запуске разреши доступ к микрофону.")}</p><button onClick={()=>setSession({started:true,finished:false,recordingId:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)})}>{t("Начать тест")}</button></section>:finished?<section className="reading-results"><header className="exam-review-heading"><h2>{t("Тест завершён")}</h2><button className="exam-review-retry" onClick={()=>{choose(0);select(0);setSession({started:false,finished:false,recordingId:''})}}>{t("Пройти ещё раз")}</button></header><p>{t("Здесь собраны твои ответы по частям и вопросам. Каждую запись можно прослушать и скачать.")}</p><div className="speaking-recording-results">
 {data.map((questions,partIndex)=><section className="speaking-recording-part" key={partIndex}><h3>{t("Часть")} {partIndex+1}</h3><ul>{questions.map((question,questionIndex)=><DownloadableClip key={answerId(partIndex,questionIndex)} id={answerId(partIndex,questionIndex)} label={t('Вопрос')+' '+(questionIndex+1)} question={question}/>)}</ul></section>)}
 </div></section>:<><TestProgress label={t("Части Speaking")} active={part} steps={[0,1,2].map(i=>({id:i,label:t('Часть')+' '+(i+1)}))} onSelect={i=>{if(!activeVoice){choose(i);select(0)}}}/><div className="speaking-card" data-voice-active={activeVoice}><div className="speaking-questions">{data[part].map((_,i)=><button key={i} aria-pressed={i===q} disabled={activeVoice} onClick={()=>select(i)}>{t("Вопрос")} {i+1}</button>)}</div><h2>{t("Часть")} {part+1} · Вопрос {q+1}</h2><pre><TestWords text={part===1?data[part][q]:data[part][q].replace(/\s+/g," ")}/></pre>{part===1&&<><p className="speaking-hint">{t("Подготовься в течение 1 минуты, затем говори 1–2 минуты.")}</p><PreparationTimer key={part+':'+q} disabled={activeVoice}/></>}<Recorder onRecording={setActiveVoice} key={test+':'+part+':'+q} id={answerId(part,q)}/><small>{t("Записи хранятся в этом браузере.")}</small></div></>}</main>
}
