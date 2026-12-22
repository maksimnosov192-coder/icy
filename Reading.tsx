import InlineQuestions from './InlineQuestions'
import {BookOpen,Headphones} from 'lucide-react'
import listening3 from "./listening-data-3.json"
import listening4 from "./listening-data-4.json"
import WordHelp from "./TestWords"
import {useState,useEffect} from 'react'
import data4 from './reading-data.json'
import data2 from './reading-data-2.json'
import data3 from './reading-data-3.json'
import './reading.css'
const norm=(s:string)=>s.trim().toLowerCase().replace(/\s+/g,' ')
type Attempt={answers:string[];deadline:number|null;finished:boolean}
function readAttempt(key:string):Attempt{
 try{const a=JSON.parse(localStorage.getItem(key)||'null');if(a&&Array.isArray(a.answers)&&Number.isFinite(a.deadline))return a}catch{}
 return {answers:[],deadline:null,finished:false}
}
export default function Reading({back,test=4,listening=false}:{back:()=>void;test?:number;listening?:boolean}){
 const data=listening?(test===3?listening3:listening4):(test===2?data2:test===3?data3:data4)
 const duration=listening?1800000:3600000
 const section=listening?"Listening":"Reading"
 const storage='icy-'+section.toLowerCase()+'-timed-21-'+test
 const [part,setPart]=useState(0)
 const [focused,setFocused]=useState(0)
 const [attempt,setAttempt]=useState<Attempt>(()=>readAttempt(storage))
 const [now,setNow]=useState(Date.now())
 const expired=attempt.deadline!==null&&now>=attempt.deadline
 const result=attempt.finished||expired
 const answers=attempt.answers
 const setAnswers=(fn:string[]|((a:string[])=>string[]))=>setAttempt(a=>{
  if(a.deadline&&Date.now()>=a.deadline)return {...a,finished:true}
  return {...a,answers:typeof fn==='function'?fn(a.answers):fn}
 })
 const finish=(value:boolean)=>setAttempt(a=>({...a,finished:value}))
 useEffect(()=>{try{localStorage.setItem(storage,JSON.stringify(attempt))}catch{}},[attempt,storage])
 useEffect(()=>{
  if(!attempt.deadline||attempt.finished)return
  const tick=()=>{const time=Date.now();setNow(time);if(time>=attempt.deadline!)setAttempt(a=>({...a,finished:true}))}
  tick();const id=window.setInterval(tick,250);window.addEventListener('focus',tick)
  return ()=>{clearInterval(id);window.removeEventListener('focus',tick)}
 },[attempt.deadline,attempt.finished])
 const remaining=Math.max(0,Math.ceil(((attempt.deadline??now+duration)-now)/1000))
 const timer=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')
 const correct=(n:number)=>{
  if(!listening&&test===2&&(n===19||n===20)){
   const pair=[norm(answers[19]||''),norm(answers[20]||'')];const value=pair[n-19]
   return ['b','d'].includes(value)&&(n===19||value!==pair[0])
  }
  if(listening){
   const pairs=test===3?[10,12,20,22]:[10,12]
   const first=pairs.find(i=>n===i||n===i+1)
   if(first!==undefined){const value=norm(answers[n]||'');return data.keys[n].toLowerCase().split('|').includes(value)&&(n===first||value!==norm(answers[first]||''))}
  }
  return data.keys[n].split('|').some(k=>norm(k)===norm(answers[n]||''))
 }
 if(!attempt.deadline)return <main className={"desk reading"+(attempt.deadline?" test-session reading-workspace"+(listening?" is-listening":" is-reading"):"")}><button onClick={back}>← {section} Tests</button><section className="reading-start"><small>CAMBRIDGE IELTS 21 · ACADEMIC</small><h1>{section} Test {test}</h1><p>{listening?"4 части · 40 вопросов · 30 минут":"3 части · 40 вопросов · 60 минут"}</p><p>После запуска начнётся обратный отсчёт. Когда время истечёт, ответы будут проверены автоматически. Можно завершить тест раньше. Время продолжает идти, даже если закрыть тест.</p><button onClick={()=>{setNow(Date.now());setAttempt({answers:[],deadline:Date.now()+duration,finished:false})}}>Начать тест</button></section></main>
 const start=listening?part*10:[0,13,26][part],end=listening?part*10+10:[13,26,40][part]
 return <main className={"desk reading"+(attempt.deadline?" test-session reading-workspace"+(listening?" is-listening":" is-reading"):"")}><header className="reading-top"><button onClick={back}>← К тестам</button><span className="reading-skill-icon">{listening?<Headphones/>:<BookOpen/>}</span><div className="reading-title"><h1><WordHelp text={'Academic '+section}/></h1><p>Cambridge IELTS 21 · Test {test}</p></div><div className="reading-status">{!result&&<strong className="reading-timer" role="timer" aria-label="Осталось времени">{timer}</strong>}<span>Ответы <b>{answers.filter(a=>a?.trim()).length}</b> / 40</span></div></header>
 {result?<section className="reading-results"><h2>Результат {data.keys.filter((_,n)=>correct(n)).length} / 40</h2><p>{expired?"Время вышло. Тест завершён автоматически.":"Тест завершён. Ответы проверены."}</p>{data.keys.map((key,n)=><div key={n} data-correct={correct(n)}><b>{n+1}. {correct(n)?'✓ Верно':'✕ Неверно'}</b><span>Твой ответ — {answers[n]||'Нет ответа'}</span><strong>Правильный — {key.replace('|',' / ')}</strong></div>)}<button onClick={()=>{setAttempt({answers:[],deadline:null,finished:false});setPart(0);for(let i=0;i<4;i++)localStorage.removeItem(storage+"-audio-"+i)}}>Пройти ещё раз</button></section>:<><nav aria-label="Части теста">{data.parts.map((_,i)=><button key={i} aria-pressed={part===i} onClick={()=>setPart(i)}>Part {i+1} · {listening?(i*10+1)+'–'+(i*10+10):['1–13','14–26','27–40'][i]}</button>)}</nav>{listening&&<div className="listening-player"><strong>Audio · Part {part+1}</strong><audio key={test+":"+part} controls preload="metadata" src={(test===3?listening3:listening4).parts[part].audio} onLoadedMetadata={e=>{try{e.currentTarget.currentTime=Number(localStorage.getItem(storage+'-audio-'+part)||0)}catch{}}} onTimeUpdate={e=>{try{localStorage.setItem(storage+'-audio-'+part,String(e.currentTarget.currentTime))}catch{}}}/><p>Пауза и перемотка аудио не останавливают таймер теста.</p></div>}<div className={"reading-columns"+(listening?" listening-columns":"")}><section className="reading-passage"><pre><WordHelp text={data.parts[part].passage}/></pre></section><section className="reading-question-panel"><InlineQuestions text={data.parts[part].questions} start={start} end={end} answers={answers} onFocus={setFocused} onAnswer={(n,value)=>setAnswers(old=>{const a=[...old];a[n]=value;return a})}/></section></div><footer><div className="reading-question-nav">{data.keys.slice(start,end).map((_,i)=>{const n=start+i;return <button key={n} aria-label={'К вопросу '+(n+1)} aria-current={focused===n?'step':undefined} data-answered={Boolean(answers[n]?.trim())} onClick={()=>{setFocused(n);const el=document.getElementById('question-'+(n+1));el?.scrollIntoView({block:'center',behavior:'smooth'});el?.querySelector<HTMLElement>('input,select')?.focus()}}>{n+1}</button>})}</div><button disabled={!part} onClick={()=>setPart(part-1)}>← Назад</button>{part<data.parts.length-1?<button onClick={()=>setPart(part+1)}>Следующая часть →</button>:null}<button onClick={()=>finish(true)}>Завершить тест</button></footer></>}
 </main>
}
