import mascot from "./speaking-mascot.json"
import {useEffect,useRef,useState} from 'react'
import {Mic,Square} from 'lucide-react'
import data3 from './speaking-data-3.json'
import data4 from './speaking-data-4.json'
import TestWords from './TestWords'
import './reading.css'
import './speaking.css'
type Clip={id:string;blob:Blob;seconds:number}
function db():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open('icy-speaking-recordings',1);r.onupgradeneeded=()=>r.result.createObjectStore('clips',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function putClip(clip:Clip){const d=await db();await new Promise<void>((resolve,reject)=>{const t=d.transaction('clips','readwrite');t.objectStore('clips').put(clip);t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error)});d.close()}
async function getClip(id:string){const d=await db();const c=await new Promise<Clip|undefined>((resolve,reject)=>{const q=d.transaction('clips').objectStore('clips').get(id);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});d.close();return c}
function Recorder({id,onRecording}:{id:string;onRecording:(active:boolean)=>void}){
 const [recording,setRecording]=useState(false),[busy,setBusy]=useState(false),[seconds,setSeconds]=useState(0),[url,setUrl]=useState(''),[error,setError]=useState(''),[stored,setStored]=useState(false)
 const canvas=useRef<HTMLCanvasElement>(null),context=useRef<AudioContext|null>(null),frame=useRef(0),pending=useRef(false)
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),alive=useRef(true),started=useRef(0),objectUrl=useRef('')
 function stop(){if(recorder.current?.state==='recording')recorder.current.stop()}
 function stopMeter(){cancelAnimationFrame(frame.current);if(context.current){void context.current.close().catch(()=>{});context.current=null}}
 function meter(source:MediaStream){
  try{const c=new AudioContext();context.current=c;void c.resume();const analyser=c.createAnalyser();analyser.fftSize=1024;c.createMediaStreamSource(source).connect(analyser);const values=new Uint8Array(analyser.fftSize)
   const draw=()=>{const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;analyser.getByteFrequencyData(values);ctx.clearRect(0,0,el.width,el.height);ctx.lineWidth=7;ctx.strokeStyle='#174f83';ctx.lineCap='round';for(let bar=0;bar<31;bar++){const lo=Math.floor(bar*7),hi=lo+7;let total=0;for(let i=lo;i<hi;i++)total+=values[i];const amp=total/7/255;const height=4+amp*(el.height-10);const x=8+bar*(el.width-16)/30;ctx.beginPath();ctx.moveTo(x,el.height/2-height/2);ctx.lineTo(x,el.height/2+height/2);ctx.stroke();}frame.current=requestAnimationFrame(draw)};frame.current=requestAnimationFrame(draw)
  }catch{setError('Запись работает, но отображение звуковой волны недоступно.')}
 }
 useEffect(()=>{onRecording(recording);return()=>onRecording(false)},[recording,onRecording])
 function show(clip:Clip){if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);objectUrl.current=URL.createObjectURL(clip.blob);setUrl(objectUrl.current);setSeconds(clip.seconds)}
 useEffect(()=>{alive.current=true;getClip(id).then(c=>{if(c&&alive.current){show(c);setStored(true)}}).catch(()=>{});return()=>{alive.current=false;stopMeter();if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());if(objectUrl.current)URL.revokeObjectURL(objectUrl.current)}},[id])
 useEffect(()=>{if(!recording)return;const t=setInterval(()=>setSeconds(Math.floor((Date.now()-started.current)/1000)),250);return()=>clearInterval(t)},[recording])
 async function start(){
  if(pending.current||recorder.current?.state==='recording')return;pending.current=true;setError('');setBusy(true)
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('В этом режиме запись недоступна. Открой сайт через localhost или HTTPS в современном браузере.')
   const s=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive.current){s.getTracks().forEach(t=>t.stop());return}stream.current=s
   const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t))
   const r=new MediaRecorder(s,mime?{mimeType:mime}:undefined),chunks:Blob[]=[];recorder.current=r
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   r.onstop=async()=>{stopMeter();s.getTracks().forEach(t=>t.stop());const clip={id,blob:new Blob(chunks,{type:r.mimeType||'audio/webm'}),seconds:Math.max(1,Math.round((Date.now()-started.current)/1000))};if(alive.current){setRecording(false);if(!clip.blob.size){setError('Запись пуста. Попробуй ещё раз.');return}show(clip);setStored(false)}try{if(clip.blob.size)await putClip(clip);if(alive.current)setStored(true)}catch{if(alive.current)setError('Не удалось сохранить запись в браузере. Она доступна для прослушивания, пока открыт этот вопрос.')}}
   r.onerror=()=>{stopMeter();s.getTracks().forEach(t=>t.stop());if(alive.current){setRecording(false);setError('Ошибка записи. Проверь микрофон и попробуй снова.')}}
   started.current=Date.now();r.start();setSeconds(0);setRecording(true);meter(s)
  }catch(e){stream.current?.getTracks().forEach(t=>t.stop());setError(e instanceof DOMException&&e.name==='NotAllowedError'?'Нет доступа к микрофону. Разреши его для сайта в настройках браузера.':e instanceof Error?e.message:'Не удалось запустить микрофон.')}finally{pending.current=false;if(alive.current)setBusy(false)}
 }
 return <div className="speaking-recorder voice-conversation" data-recording={recording}><div className="speaking-companion"><img src={mascot.image} alt="Айси — собеседник для практики Speaking"/><p role="status">{busy?'Подключаем микрофон…':recording?'Идёт запись':'Готов слушать'}</p></div><div className="voice-wave"><canvas ref={canvas} width={600} height={72} aria-label="Звуковая волна микрофона"/><span role="timer">{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</span></div><div className="voice-controls">{!recording?<button className="voice-round voice-mic" disabled={busy} aria-label="Начать запись ответа" onClick={start}><Mic size={30}/></button>:<button className="voice-round voice-stop" aria-label="Остановить запись" onClick={stop}><Square size={25} fill="currentColor"/></button>}</div><p className="voice-label">{recording?'Остановить запись':url?'Записать ещё раз':'Записать ответ'}</p>{error&&<p role="alert">{error}</p>}{url&&!recording&&<div className="voice-playback"><audio controls src={url}/><small>{stored?'Ответ сохранён':'Сохраняем ответ…'}</small></div>}</div>

}
export default function Speaking({test,back}:{test:number;back:()=>void}){
 const data=test===3?data3:data4
 const [started,start]=useState(false),[part,choose]=useState(0),[q,select]=useState(0),[activeVoice,setActiveVoice]=useState(false)
 return <main className={"desk reading speaking"+(started?" test-session":"")} data-voice-active={activeVoice}><header><button onClick={back}>← Speaking Tests</button><h1>Cambridge IELTS 21 · Speaking Test {test}</h1></header>{!started?<section className="reading-start"><small>ACADEMIC SPEAKING</small><h1>Speaking Test {test}</h1><p>3 части · 11 вопросов</p><p>Поговори с Айси: нажми на круглый микрофон и отвечай на вопрос. Когда закончишь, нажми стоп. При первом запуске разреши доступ к микрофону.</p><button onClick={()=>start(true)}>Начать тест</button></section>:<><nav aria-label="Части Speaking">{[0,1,2].map(i=><button key={i} aria-pressed={i===part} onClick={()=>{choose(i);select(0)}}>Part {i+1}</button>)}</nav><div className="speaking-card" data-voice-active={activeVoice}><div className="speaking-questions">{data[part].map((_,i)=><button key={i} aria-pressed={i===q} onClick={()=>select(i)}>Вопрос {i+1}</button>)}</div><h2>Part {part+1} · Question {q+1}</h2><pre><TestWords text={part===1?data[part][q]:data[part][q].replace(/\s+/g," ")}/></pre>{part===1&&<p className="speaking-hint">Подготовься в течение 1 минуты, затем говори 1–2 минуты.</p>}<Recorder onRecording={setActiveVoice} key={test+':'+part+':'+q} id={'icy-speaking-21-'+test+'-part-'+(part+1)+'-question-'+(q+1)}/><small>Записи хранятся локально. Автоматическая оценка Speaking пока недоступна.</small></div></>}</main>
}
