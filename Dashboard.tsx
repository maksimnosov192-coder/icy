import StudySticker from "./StudySticker"
import WordHelp from "./WordHelp"
import Icy,{Outfit,useIcy} from "./Icy"
import {useContext,useState,useEffect} from "react"
import {Check,ChevronLeft,ChevronRight,Headphones,BookOpen,PenLine,Mic, Sparkles} from "lucide-react"
import {Lang} from "./language"
import "./dashboard.css"

import {skills,mins,topics,today,fromDay,plan,storage,initial,type Log} from "./study-plan"
const icons=[Headphones,BookOpen,PenLine,Mic]
const colors=["#7562df","#179b91","#ed8752","#d25e99"]
export default function Dashboard({showProgress=false,goHome}:{showProgress?:boolean;goHome:()=>void}){
 const wallet=useIcy()
 const [calendar,setCalendar]=useState(false)
 const [calendarMode,setCalendarMode]=useState(0)
 const [overview,setOverview]=useState(showProgress)
 const [section,setSection]=useState<number|null>(null)
 const [room,setRoom]=useState(false)
 const lang=useContext(Lang)
 const tr=(...s:string[])=>s[lang]
 const fmt=(d:number,options:Intl.DateTimeFormatOptions)=>fromDay(d).toLocaleDateString(tr("ru","en-GB","kk"),{...options,timeZone:"UTC"})
 const [day,choose]=useState(today)
 const [log,save]=useState(initial)
 useEffect(()=>{try{localStorage.setItem(storage,JSON.stringify(log))}catch{}},[log])
 const dt=fromDay(day)
 const first=Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth(),1)/86400000
 const month=(delta:number)=>Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+delta,1)/86400000
 const tasks=plan(day)
 const done=(d:number,k:number)=>!!log[d+":"+k]
 const count=tasks.filter(k=>done(day,k)).length
 const duration=(completed:boolean)=>tasks.reduce((sum,k)=>sum+(!completed||done(day,k)?mins[k%4]:0),0)
 const all=Object.keys(log).filter(k=>log[k])
 const xp=all.length*10
 const level=Math.floor(xp/100)+1
 const completed=skills.map((_,i)=>all.filter(k=>Number(k.split(":")[1])%4===i))
 const progress=completed.map(tasks=>Math.min(100,tasks.length*5))
 const unit=tr("мин","min","мин")
 function ring(i:number,mode:"dashboard"|"mini"|"large"="dashboard"){
  return <div className={"skill-ring ring-"+mode} style={{color:colors[i]}} aria-hidden="true">
   <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="33" fill="none"/><circle cx="40" cy="40" r="33" fill="none" pathLength="100" strokeDasharray={progress[i]?progress[i]+" 100":"0 100"} strokeLinecap={progress[i]?"round":"butt"}/></svg>
   {mode!=="mini"&&<div className="ring-caption"><b>{progress[i]}%</b>{mode==="large"&&<small>{completed[i].length} / 20</small>}</div>}
  </div>
 }
 if(overview)return <main className="desk skill-screen"><div className="board skill-board">
  <header><button className="icy-pill" autoFocus key={section??"overview"} onClick={()=>section!==null?setSection(null):showProgress?goHome():setOverview(false)}>← {section===null?tr("К подготовке","Back to study","Дайындыққа"):tr("Все секции","All sections","Барлық бөлімдер")}</button><small>{tr("Демоданные","Demo data","Демо деректер")}</small></header>
  <h1>{section===null?tr("Прогресс по секциям","Section progress","Бөлімдер бойынша ілгерілеу"):<WordHelp text={skills[section]}/>}</h1>
  {section===null?<div className="skill-folders">{skills.map((skill,i)=>{
   const Icon=icons[i]
   return <button key={skill} className="skill-folder" style={{"--skill-accent":colors[i]} as React.CSSProperties} onClick={()=>setSection(i)}>
    <strong><Icon size={19} aria-hidden="true"/>{skill}</strong>
    <span className="skill-card-value"><b>{progress[i]}%</b><small>{completed[i].length} / 20 {tr("занятий","tasks","сабақ")}</small></span>{ring(i,"mini")}
   </button>
  })}</div>:
   <section className="skill-detail">
    <div className="skill-hero">{ring(section,"large")}<p className="sr-only">{progress[section]}% · {completed[section].length} / 20 {tr("занятий выполнено","tasks completed","сабақ орындалды")}</p><p>{tr("До цели","Remaining","Мақсатқа дейін")} · {Math.max(0,20-completed[section].length)}</p></div>
    <div><h2>{tr("Выполненные задания","Completed tasks","Орындалған тапсырмалар")}</h2>
     {completed[section].length?<ul>{[...completed[section]].sort((a,b)=>Number(b.split(":")[0])-Number(a.split(":")[0])).map(key=>{
      const [date,topic]=key.split(":").map(Number)
      return <li key={key}><strong><WordHelp text={topics[topic][lang]}/></strong><span>{fmt(date,{day:"numeric",month:"short"})} · {mins[section]} {unit}</span></li>
     })}</ul>:<p>{tr("Пока нет выполненных заданий","No completed tasks yet","Әзірге орындалған тапсырма жоқ")}</p>}
    </div>
   </section>}
 </div></main>
 if(room)return <Icy xp={xp} close={()=>setRoom(false)}/>
 const weekday=(d:number)=>(fromDay(d).getUTCDay()+6)%7
 const mode=calendar?calendarMode:0
 const gridStart=mode===2?day:mode===1?day-weekday(day):first-weekday(first)
 const gridSize=mode===2?1:mode===1?7:Math.ceil((weekday(first)+month(1)-first)/7)*7
 const step=(delta:number)=>choose(mode===0?month(delta):day+delta*(mode===1?7:1))
 const schedule=<>
  <section className={"month"+(calendar?"":" open-card")}>
    {!calendar&&<button className="card-open" aria-label={tr("Открыть календарь","Open calendar","Күнтізбені ашу")} onClick={()=>setCalendar(true)}/>}
    <div className="calendar-content" inert={!calendar}>
    {calendar&&<div className="calendar-modes" role="group" aria-label={tr("Вид календаря","Calendar view","Күнтізбе көрінісі")}>
     {[tr("Месяц","Month","Ай"),tr("Неделя","Week","Апта"),tr("День","Day","Күн")].map((label,i)=><button key={label} aria-pressed={mode===i} onClick={()=>setCalendarMode(i)}>{label}</button>)}
    </div>}
    <header><h2>{fmt(first,{month:"long",year:"numeric"}).replace(" г.","")}</h2>
    <button aria-label={tr("Назад по календарю","Previous period","Алдыңғы кезең")} onClick={()=>step(-1)}><ChevronLeft/></button>
    <button aria-label={tr("Вперёд по календарю","Next period","Келесі кезең")} onClick={()=>step(1)}><ChevronRight/></button></header>
    <div className="days" data-single={mode===2}>
      {Array.from({length:mode===2?1:7},(_,i)=><small key={i}>{fmt(mode===2?day:4+i,{weekday:"short"})}</small>)}
      {Array.from({length:gridSize},(_,i)=>{
        const d=gridStart+i
        return <button key={d} data-outside={d<first||d>=month(1)} aria-label={fmt(d,{dateStyle:"long"})} aria-pressed={d===day} aria-current={d===today?"date":undefined} onClick={()=>choose(d)}>
        <span>{fromDay(d).getUTCDate()}</span>{plan(d).some(k=>done(d,k))&&<i/>}</button>
      })}
    </div>
    {calendar&&<button className="today" onClick={()=>choose(today)}>{tr("Сегодня","Today","Бүгін")}</button>}
    </div>
  </section>
  <section className="agenda">
    <header><h2>{day===today?tr("Цели на сегодня","Today’s goals","Бүгінгі мақсаттар"):fmt(day,{day:"numeric",month:"long"})}</h2><b>{count} / 3</b></header>
    <p>{duration(true)} / {duration(false)} {unit} · {day>today?tr("В плане","Planned","Жоспарда"):count===3?tr("Всё готово!","All done!","Бәрі дайын!"):tr("+10 XP · +10 монет","+10 XP · +10 coins","+10 XP · +10 тиын")}</p>
    {tasks.map(k=>{
      const i=k%4,Icon=icons[i],key=day+":"+k
      return <button key={k} disabled={day>today} aria-pressed={done(day,k)} onClick={()=>{if(!log[key])wallet.claim("task:"+key,10);save(prev=>({...prev,[key]:!prev[key]}))}}>
        <StudySticker icon={Icon}/>
        <div><small>{skills[i]} · {mins[i]} {unit}</small><strong>{topics[k][lang]}</strong></div>
        <i>{done(day,k)&&<Check size={16}/>}</i>
      </button>
    })}
  </section>
 </>
 if(calendar)return <main className="desk calendar-screen"><div className="board calendar-board">
  <header><button className="icy-pill" autoFocus onClick={()=>setCalendar(false)}>← {tr("К подготовке","Back to study","Дайындыққа")}</button><small>{tr("Демоданные","Demo data","Демо деректер")}</small></header>
  <h1>{tr("Учебный календарь","Study calendar","Оқу күнтізбесі")}</h1>
  {schedule}
 </div></main>
 return <main className="desk"><div className="board study-board">
  <header><h1>{tr("Моя подготовка","My study plan","Менің дайындығым")}</h1><small>{tr("Демоданные","Demo data","Демо деректер")}</small></header>
  {schedule}
  <section className="buddy open-card">
    <header><h2>{tr("Айси","Icy","Айси")}</h2><b lang="en">Level {level}</b></header>
    <button className="card-open" aria-label={tr("Открыть гардероб Айси","Open Icy’s wardrobe","Айсидің киімдерін ашу")} onClick={()=>setRoom(true)}/>
    <div className="pet" key={xp} style={{width:Math.min(146,104+level*6)}}><Sparkles size={21}/><Outfit ids={wallet.worn}/></div>
    <div className="energy" lang="en">
      <div>Energy Level <strong aria-live="polite">{xp%100}%</strong></div>
      <div role="progressbar" aria-label="Energy Level" aria-valuenow={xp%100}><i style={{width:xp%100+"%"}}/></div>
    </div>
    <span className="card-action" aria-hidden="true">{tr("Гардероб Айси","Icy’s wardrobe","Айсидің киімдері")}</span>
  </section>
  <section className="skills open-card">
    <button className="card-open" aria-label={tr("Прогресс по секциям","Section progress","Бөлімдер бойынша ілгерілеу")} onClick={()=>setOverview(true)}/>
    <h2>{tr("Прогресс по секциям","Section progress","Бөлімдер бойынша ілгерілеу")}</h2>
    <p>{tr("Цель — 20 занятий в каждой секции","Goal — 20 tasks per section","Мақсат — әр бөлімде 20 сабақ")}</p>
    <div>{skills.map((skill,i)=><div key={skill} aria-label={skill+" "+progress[i]+"%"}>{ring(i)}{skill}</div>)}</div>
    <span className="card-action" aria-hidden="true">{tr("Подробнее о прогрессе","View progress details","Үлгерім туралы")}</span>
  </section>
 </div></main>
}
