import {useEffect,useRef,useState} from 'react'
import {Flag,Clock3,Trophy,Pause,Play,Settings,LogOut,Mic,MicOff,RotateCcw,ArrowRight,X,Volume2} from 'lucide-react'
import topics from './racing-topics.json'
import {advanceRace,raceRank,RACE_SECONDS,PREP_SECONDS} from './racing-engine'
import './speak-racing.css'
const track='M550 800 H260 Q80 800 80 600 V280 C80 100 260 100 260 270 C260 350 200 400 200 480 C200 620 400 620 400 480 C400 390 350 310 350 220 C350 60 550 60 550 220 C550 310 490 360 490 430 Q490 500 560 500 C620 500 620 630 530 630 C420 630 420 710 530 710 H850 C950 710 950 600 850 600 H800 C680 600 680 500 800 500 H850 C950 500 950 380 850 380 H780 C650 380 650 260 780 260 H890 Q1040 260 1040 410 V600 Q1040 800 890 800 Z'
type Phase='ready'|'connecting'|'prep'|'race'|'result'
type Hud={seconds:number;distance:number;rank:number;signal:number;active:number;bots:number[]}
const initial:Hud={seconds:60,distance:0,rank:4,signal:0,active:0,bots:[0,0,0]}
function Car({color,n,player=false}:{color:string;n:number;player?:boolean}){
 return <g className="sr-car-shape"><ellipse cx="0" cy="4" rx="25" ry="14" fill="#071125" opacity=".3"/><rect x="-20" y="-17" width="10" height="8" rx="3" fill="#17202c"/><rect x="10" y="-17" width="10" height="8" rx="3" fill="#17202c"/><rect x="-20" y="9" width="10" height="8" rx="3" fill="#17202c"/><rect x="10" y="9" width="10" height="8" rx="3" fill="#17202c"/><rect x="-27" y="-12" width="51" height="24" rx="10" fill={color} stroke="#ffffffaa" strokeWidth="1.5"/><path d="M-8-10 5-10 13-6V6L5 10H-8Z" fill="#133451"/><path d="M-24-11v22M20-9v18" stroke={color} strokeWidth="6"/><path d="M15-8h5m-5 16h5" stroke="#fff6a6" strokeWidth="3"/>{player?<g><path d="m-7 7 3-13 9 13Z" fill="white"/><circle cx="-2" cy="2" r="1" fill="#164c88"/><circle cx="2" cy="2" r="1" fill="#164c88"/></g>:<text fill="white" fontSize="12" fontWeight="900" textAnchor="middle" x="-4" y="4">{n}</text>}</g>
}
export function RacingTrack({positions=[0,.18,.4,.7],pathRef,carRefs}:{positions?:number[];pathRef?:React.RefObject<SVGPathElement|null>;carRefs?:React.RefObject<(SVGGElement|null)[]>}){
 return <svg className="sr-track" viewBox="0 0 1130 850" role="img" aria-label="Извилистая гоночная трасса с четырьмя машинами"><defs><filter id="sr-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#164c88" floodOpacity=".23"/></filter><linearGradient id="sr-asphalt" x2="0" y2="1"><stop stopColor="#484d58"/><stop offset="1" stopColor="#303743"/></linearGradient><pattern id="sr-checks" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="white"/><path d="M0 0h6v6H0zm6 6h6v6H6z" fill="#263044"/></pattern></defs><g fill="none" strokeLinejoin="round" filter="url(#sr-shadow)"><path d={track} stroke="white" strokeWidth="80"/><path d={track} stroke="#075df5" strokeWidth="74"/><path d={track} stroke="white" strokeWidth="74" strokeDasharray="12 12"/><path d={track} stroke="#bec8d8" strokeWidth="64"/><path ref={pathRef} id="sr-road-path" d={track} stroke="url(#sr-asphalt)" strokeWidth="60"/><path d={track} stroke="#fff" strokeWidth="2.5" strokeDasharray="12 14" strokeOpacity=".85"/></g><path d="M550 768h20v64h-20z" fill="url(#sr-checks)"/><text x="528" y="824" fill="white" fontSize="13" fontWeight="800" textAnchor="end">START</text><text x="582" y="824" fill="white" fontSize="13" fontWeight="800">FINISH</text>{[[80,400,-90],[350,800,0],[1040,480,-90],[815,260,180],[510,305,95]].map(([x,y,a],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${a})`} fill="#22c9ff"><path d="M-15-3H2v-6L17 0 2 9V3h-17z"/></g>)}{['#075df5','#ff3b45','#65c800','#ffb800'].map((color,i)=><g key={color} ref={el=>{if(carRefs)carRefs.current[i]=el}} transform={`translate(${i===0?640:640+i*65} ${i===0?754:785}) rotate(180)`} data-position={positions[i]}><Car color={color} n={i+1} player={i===0}/></g>)}</svg>
}
export default function SpeakRacing({back}:{back:()=>void}){
 const [phase,setPhase]=useState<Phase>('ready'),[paused,setPaused]=useState(false),[settings,setSettings]=useState(false),[error,setError]=useState(''),[sensitivity,setSensitivity]=useState(55),[translated,setTranslated]=useState(false)
 const [topic,setTopic]=useState(()=>topics[Math.floor(Math.random()*topics.length)]),[hud,setHud]=useState<Hud>(initial),[prep,setPrep]=useState(PREP_SECONDS)
 const path=useRef<SVGPathElement>(null),cars=useRef<(SVGGElement|null)[]>([]),audio=useRef<{stream:MediaStream;ctx:AudioContext;source:MediaStreamAudioSourceNode;analyser:AnalyserNode}|null>(null)
 const running=useRef(false),mounted=useRef(true),request=useRef(0),phaseRef=useRef(phase),pauseRef=useRef(false),gainRef=useRef(sensitivity),sim=useRef({...initial,elapsed:0,speed:.012,boostHold:0,prep:PREP_SECONDS})
 useEffect(()=>{phaseRef.current=phase},[phase]);useEffect(()=>{pauseRef.current=paused||settings},[paused,settings]);useEffect(()=>{gainRef.current=sensitivity},[sensitivity])
 function releaseMic(){const a=audio.current;audio.current=null;if(a){a.stream.getTracks().forEach(t=>t.stop());a.source.disconnect();void a.ctx.close().catch(()=>{})}}
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;request.current++;releaseMic()}},[])
 async function start(){
  if(running.current)return;running.current=true;const id=++request.current;releaseMic();setError('');setPhase('connecting');setPaused(false);setSettings(false)
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('Для микрофона открой игру через HTTPS или localhost.')
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
   if(!mounted.current||id!==request.current){stream.getTracks().forEach(t=>t.stop());return}
   const ctx=new AudioContext(),source=ctx.createMediaStreamSource(stream),analyser=ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.7;source.connect(analyser)
   audio.current={stream,ctx,source,analyser};await ctx.resume()
   if(!mounted.current||id!==request.current){releaseMic();return}
   stream.getAudioTracks()[0].addEventListener('ended',()=>{if(mounted.current&&audio.current?.stream===stream){setPaused(true);setError('Микрофон отключён. Подключи его и начни новый заезд.')}})
   sim.current={...initial,bots:[0,0,0],elapsed:0,speed:.012,boostHold:0,prep:PREP_SECONDS};setHud(initial);setPrep(PREP_SECONDS);setPhase('prep')
  }catch(e){if(mounted.current){setError(e instanceof DOMException?(e.name==='NotAllowedError'?'Разреши доступ к микрофону в браузере и попробуй снова.':e.name==='NotFoundError'?'Микрофон не найден. Подключи его и попробуй снова.':'Не удалось подключить микрофон. Попробуй ещё раз.'):e instanceof Error?e.message:'Не удалось включить микрофон.');setPhase('ready')}releaseMic()}
  finally{running.current=false}
 }
 useEffect(()=>{
  let raf=0,last=0,paint=0
  const samples=new Float32Array(1024)
  function tick(time:number){
   const dt=last?Math.min((time-last)/1000,.1):0;last=time
   const s=sim.current,a=audio.current,p=phaseRef.current
   let signal=0
   if(a&&!pauseRef.current&&(p==='prep'||p==='race')){
    a.analyser.getFloatTimeDomainData(samples)
    let power=0;for(const value of samples)power+=value*value
    const rms=Math.sqrt(power/samples.length),threshold=.004+(100-gainRef.current)*.0002
    signal=Math.min(1,Math.max(0,(rms-threshold)/threshold*2))
   }
   if(!pauseRef.current){
    if(p==='prep'){s.prep=Math.max(0,s.prep-dt);if(s.prep===0){phaseRef.current='race';setPhase('race')}}
    if(p==='race'){
     const step=Math.min(dt,RACE_SECONDS-s.elapsed);s.elapsed+=step
     const next=advanceRace(s.distance,s.speed,signal,step,s.boostHold);s.distance=next.distance;s.speed=next.speed;s.boostHold=next.boostHold
     s.bots=s.bots.map((v,i)=>v+(.034+i*.002+Math.sin(s.elapsed*.55+i*2)*.003)*step)
     if(signal>.05)s.active+=step
     s.rank=raceRank(s.distance,s.bots)
     if(s.elapsed>=RACE_SECONDS){phaseRef.current='result';setPhase('result');releaseMic()}
    }
   }
   const road=path.current
   if(road){const len=road.getTotalLength();[s.distance,...s.bots].forEach((distance,i)=>{
    const offset=i===0?0:(i-2)*.004,at=((distance+offset)%1+1)%1*len,point=road.getPointAtLength(at),ahead=road.getPointAtLength((at+2)%len),angle=Math.atan2(ahead.y-point.y,ahead.x-point.x),lane=i%2===0?-14:14
    cars.current[i]?.setAttribute('transform',`translate(${point.x-Math.sin(angle)*lane} ${point.y+Math.cos(angle)*lane}) rotate(${angle*180/Math.PI})`)
   })}
   if(time-paint>80){setHud({seconds:Math.max(0,Math.ceil(RACE_SECONDS-s.elapsed)),distance:s.distance,rank:s.rank,signal,active:s.active,bots:[...s.bots]});setPrep(Math.ceil(s.prep));paint=time}
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
  const visibility=()=>{if(document.hidden&&(phaseRef.current==='prep'||phaseRef.current==='race'))setPaused(true)}
  document.addEventListener('visibilitychange',visibility)
  return()=>{cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility)}
 },[])
 const isPlaying=phase==='race'||phase==='prep',clock=phase==='prep'?prep:hud.seconds
 return <main className="desk game-session speak-racing"><header className="sr-header"><div className="sr-brand">ICY<span/> <h1>Speak Racing</h1></div><div className="sr-hud"><span><Flag/>Круг <b>{Math.min(3,Math.floor(hud.distance)+1)} / 3</b></span><span><Clock3/><b>{String(Math.floor(clock/60)).padStart(2,'0')}:{String(clock%60).padStart(2,'0')}</b></span><span className="sr-rank"><Trophy/><b>{hud.rank} / 4</b></span></div><div className="sr-actions"><button aria-label={paused?'Продолжить гонку':'Пауза'} disabled={!isPlaying} onClick={()=>setPaused(v=>!v)}>{paused?<Play/>:<Pause/>}</button><button aria-label="Настройки микрофона" onClick={()=>setSettings(v=>!v)}><Settings/></button><button aria-label="Выйти к играм" onClick={back}><LogOut/></button></div></header>
 <div className="sr-layout"><section className="sr-circuit"><RacingTrack pathRef={path} carRefs={cars}/><div className="sr-track-caption"><i className={hud.signal>.05?'active':''}/>{phase==='race'?(hud.signal>.05?'Отлично, продолжай говорить!':'Машина едет медленно. Говори, чтобы ускориться.'):phase==='prep'?'Подготовь ответ. Тема останется на экране.':'Твой голос — твоя скорость'}</div>
 {(phase==='ready'||phase==='connecting')&&<div className="sr-overlay sr-ready"><div><h2>Готов к заезду?</h2><p>30 секунд на подготовку, 60 секунд на гонку. Звук ускоряет синюю машину, тишина замедляет её.</p><button className="sr-primary" disabled={phase==='connecting'} onClick={start}><Mic size={20}/>{phase==='connecting'?'Подключаем микрофон…':'Включить микрофон и начать'}</button><small>Смысл и произношение не оцениваются. Шум тоже может ускорять машину.</small></div></div>}
 {phase==='prep'&&!paused&&!settings&&<div className="sr-prep"><span>Подготовка</span><b>{prep}</b><button onClick={()=>{phaseRef.current='race';setPhase('race')}}>Поехали <ArrowRight size={16}/></button></div>}
 {paused&&isPlaying&&!settings&&<div className="sr-overlay sr-pause"><div><Pause size={34}/><h2>Пауза</h2><p>Таймер и машины остановлены.</p><button className="sr-primary" onClick={()=>setPaused(false)}><Play size={18}/>Продолжить</button></div></div>}
 {phase==='result'&&<div className="sr-overlay sr-finish"><div><Trophy size={38}/><span className="sr-eyebrow">ФИНИШ</span><h2>{hud.rank===1?'Первое место!':'Отличный заезд!'}</h2><div className="sr-result-stats"><span><b>{hud.rank} / 4</b>Место</span><span><b>{Math.round(hud.distance*1000)} м</b>Дистанция</span><span><b>{Math.round(hud.active)} с</b>Со звуком</span></div><p>Это игровая статистика, а не оценка IELTS.</p><button className="sr-primary" onClick={()=>{setTopic(topics[(topics.indexOf(topic)+1+Math.floor(Math.random()*(topics.length-1)))%topics.length]);void start()}}><RotateCcw size={18}/>Новый заезд</button><button className="sr-secondary" onClick={back}>К играм</button></div></div>}
 </section><aside className="sr-topic"><div className="sr-topic-top"><span><Volume2 size={20}/>Speaking</span><button aria-pressed={translated} onClick={()=>setTranslated(v=>!v)}>{translated?'EN':'RU'}</button></div><h2>{translated?topic.translation:topic.title}</h2><ul>{(translated?topic.ruPrompts:topic.prompts).map(prompt=><li key={prompt}><i/>{prompt}</li>)}</ul><div className="sr-voice"><div className="sr-wave" aria-hidden="true">{Array.from({length:9},(_,i)=><i key={i} style={{height:8+hud.signal*(16+Math.sin(i*2)*12)+(i%3)*3}}/>)}</div><div className="sr-mic" data-active={hud.signal>.05}>{isPlaying&&!paused?<Mic size={42}/>:<MicOff size={42}/>}</div><div className="sr-wave" aria-hidden="true">{Array.from({length:9},(_,i)=><i key={i} style={{height:8+hud.signal*(16+Math.cos(i*2)*12)+(i%3)*3}}/>)}</div></div><p className="sr-mic-status" role="status">{phase==='connecting'?'Ждём разрешение микрофона':isPlaying?(paused||settings?'На паузе':hud.signal>.05?'Микрофон слышит звук':'Микрофон включён'):phase==='result'?'Микрофон выключен':'Микрофон включится перед стартом'}</p>{error&&<div className="sr-error" role="alert">{error}{isPlaying&&<button onClick={start}>Подключить заново</button>}</div>}</aside></div>
 {settings&&<div className="sr-settings-shade"><section className="sr-settings" role="dialog" aria-modal="true" aria-label="Настройки микрофона"><button className="sr-settings-close" aria-label="Закрыть настройки" onClick={()=>setSettings(false)}><X/></button><h2>Микрофон</h2><p>Обычного голоса достаточно. Кричать не нужно.</p><label>Чувствительность <b>{sensitivity}%</b><input type="range" min="1" max="100" value={sensitivity} onChange={e=>setSensitivity(Number(e.target.value))}/></label><p>Если машина ускоряется от фонового шума, уменьши чувствительность.</p><button className="sr-primary" onClick={()=>setSettings(false)}>Готово</button></section></div>}
 </main>
}
