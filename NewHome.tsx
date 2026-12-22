import {useState,type CSSProperties} from 'react'
import {Headphones,Mic,BookOpen,Languages,MessageCircle,PenLine,Play,ChevronLeft,ChevronRight} from 'lucide-react'
import mascot from './graduate-mascot.json'
import './new-home.css'
const sections=[{name:'Listening',Icon:Headphones,color:'#FF3B45',detail:'Аудио 4 · ~12 мин',title:'Аудио 4',time:'≈12 мин',route:3},{name:'Speaking',Icon:Mic,color:'#FFB800',detail:'Часть 3 · ~10 мин',title:'Часть 3',time:'≈10 мин',route:3},{name:'Reading',Icon:BookOpen,color:'#00C8B2',detail:'Тест 3 · ~20 мин',title:'Тест 3',time:'≈20 мин',route:3},{name:'Словарь',Icon:Languages,color:'#7C3AFF',detail:'4 карточки',title:'Повторение слов',time:'4 слова',route:5},{name:'Поговорить с Айси',Icon:MessageCircle,color:'#1D5FF2',detail:'0/5 мин',title:'Разговор с Айси',time:'≈5 мин',route:3},{name:'Writing',Icon:PenLine,color:'#65C800',detail:'Task 1 · ~20 мин',title:'Task 1',time:'≈20 мин',route:3}]
export default function NewHome({navigate}:{navigate:(n:number)=>void}){
 const [selected,select]=useState(0)
 const [week,setWeek]=useState(()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d})
 const [day,setDay]=useState(()=>new Date().toDateString())
 const current=sections[selected],Icon=current.Icon,today=new Date()
 const days=Array.from({length:7},(_,i)=>new Date(week.getFullYear(),week.getMonth(),week.getDate()+i))
 const shift=(n:number)=>setWeek(new Date(week.getFullYear(),week.getMonth(),week.getDate()+n*7))
 const weekTitle=week.toLocaleDateString('ru',{day:'numeric',month:'short'})+' — '+days[6].toLocaleDateString('ru',{day:'numeric',month:'short'})
 return <main className="desk new-home"><header className="nh-greeting">
 <div className="nh-greeting-copy"><h1>Привет, Максим!</h1></div>

 </header>
 <section className="nh-exam" aria-label="Пример прогресса подготовки"><div className="nh-exam-main"><div className="nh-exam-title"><h2>До экзамена 52 дня</h2><small>Демоданные</small></div><div className="nh-score-track"><span className="nh-current"><b>7.0</b><i/><small>СЕЙЧАС</small></span><div className="nh-track-line"/>{[0,1,2,3,4,5].map(i=><em key={i} style={{left:(63+i*7)+'%'}}/>)}<time>{new Date(today.getTime()+52*86400000).toLocaleDateString('ru',{day:'numeric',month:'long'})}</time></div></div><div className="nh-target"><strong>7.5</strong><span>ЦЕЛЬ</span></div></section>
 <div className="nh-calendar"><header><button aria-label="Предыдущая неделя" onClick={()=>shift(-1)}><ChevronLeft size={18}/></button><h3>{weekTitle}</h3><button aria-label="Следующая неделя" onClick={()=>shift(1)}><ChevronRight size={18}/></button></header><div className="nh-calendar-grid nh-week-grid">{days.map(d=><button key={d.toDateString()} aria-label={d.toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'})} aria-current={d.toDateString()===today.toDateString()?'date':undefined} aria-pressed={day===d.toDateString()} onClick={()=>setDay(d.toDateString())}><small>{d.toLocaleDateString('ru',{weekday:'short'})}</small><b>{d.getDate()}</b></button>)}</div></div>
 <section className="nh-plan"><header><h2>Твой план на сегодня</h2><span>Демо-план · ~47 мин</span></header><div className="nh-plan-content"><div className="nh-tasklist">{sections.slice(0,5).map(({name,Icon,color,detail},i)=><button key={name} onClick={()=>select(i)} aria-pressed={selected===i} style={{'--task-color':color} as CSSProperties}><span className="nh-task-number">{selected===i?'•••':i+1}</span><span className="nh-task-icon"><Icon size={23}/></span><span><b>{name}</b><small>{detail}</small></span></button>)}</div>
 <div className="nh-deck" style={{'--task-color':current.color} as CSSProperties}><div className="nh-back-card nh-back-second"><BookOpen size={34}/><span>≈20 мин</span></div><div className="nh-back-card nh-back-first"><Mic size={34}/><span>≈10 мин</span></div><article className="nh-front-card"><small>{selected+1} / 5</small><h3>{current.name}<br/>·<br/>{current.title}</h3><Icon className="nh-large-icon" size={65} strokeWidth={2}/><p>{current.time}</p><button onClick={()=>navigate(current.route)}><Play size={18} fill="currentColor"/>Начать</button></article></div>
 <div className="nh-mascot"><img src={mascot.image} alt="Айси поддерживает твою подготовку"/></div></div></section>
</main>
}
