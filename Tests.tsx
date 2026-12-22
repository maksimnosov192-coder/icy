import Speaking from "./Speaking"
import Writing from "./Writing"
import Reading from "./Reading"
import {useState} from "react"
import {useContext} from 'react'
import {BookOpen,Headphones,PenLine,Mic,ArrowUpRight} from 'lucide-react'
import {Lang,useText} from './language'
import './tests.css'
const cards=[
 {name:'Reading',Icon:BookOpen,color:'#00C8B2',desc:['Тренируй понимание текста, поиск деталей и работу с разными типами вопросов.','Practise understanding texts, finding details and answering different question types.','Мәтінді түсіну, мәліметтерді табу және сұрақ түрлерімен жұмыс істеу.'],tags:'Academic · General Training'},
 {name:'Listening',Icon:Headphones,color:'#FF3B45',desc:['Развивай навыки аудирования и учись замечать важные детали в записи.','Build your listening skills and learn to catch important details in recordings.','Тыңдау дағдысын дамытып, аудиодағы маңызды мәліметтерді байқауды үйрен.'],tags:'Parts 1–4'},
 {name:'Writing',Icon:PenLine,color:'#65C800',desc:['Практикуй описание графиков, структуру эссе и аргументацию своих идей.','Practise describing charts, structuring essays and supporting your ideas.','Графиктерді сипаттау, эссе құру және ойыңды дәлелдеуді жаттықтыр.'],tags:'Task 1 · Task 2'},
 {name:'Speaking',Icon:Mic,color:'#FFB800',desc:['Учись разворачивать ответы, говорить увереннее и раскрывать тему.','Develop your answers, speak with confidence and explore each topic.','Жауаптарыңды кеңейтіп, сенімді сөйлеп, тақырыпты ашуды үйрен.'],tags:'Parts 1–3'}
]
export default function Tests(){
 const [reading,openReading]=useState(false)
 const [speaking,openSpeaking]=useState(false)
 const [writing,openWriting]=useState(false)
 const [listening,openListening]=useState(false)
 const [selected,selectTest]=useState<number|null>(null)
 const lang=useContext(Lang),t=useText()
 if(speaking&&selected)return <Speaking key={selected} test={selected} back={()=>selectTest(null)}/>
 if(writing&&selected)return <Writing key={selected} test={selected} back={()=>selectTest(null)}/>
 if((reading||listening)&&selected)return <Reading key={(listening?"l":"r")+selected} listening={listening} test={selected} back={()=>selectTest(null)}/>
 const activeCard=cards.find(card=>card.name===(speaking?'Speaking':writing?'Writing':listening?'Listening':'Reading'))!
 const ActiveIcon=activeCard.Icon
 if(reading||listening||writing||speaking)return <main className="desk tests"><div className="tests-wrap"><button className="icy-pill" onClick={()=>{openReading(false);openListening(false);openWriting(false);openSpeaking(false)}}>← Тесты</button><header><h1>IELTS {speaking?"Speaking":writing?"Writing":listening?"Listening":"Reading"} Tests</h1><p>Cambridge IELTS 21 · Academic</p></header><div className="test-grid">{((listening||writing||speaking)?[3,4]:[2,3,4]).map(n=><article className="test-card" key={n} style={{'--test-color':activeCard.color} as React.CSSProperties}><span className="test-icon"><ActiveIcon/></span><h2>{speaking?"Speaking":writing?"Writing":listening?"Listening":"Reading"} Test {n}</h2><p>{speaking?"3 части · запись голоса":writing?"2 задания · 60 минут":listening?"4 части · 40 вопросов · 30 минут":"3 части · 40 вопросов · 60 минут"}</p><button onClick={()=>selectTest(n)}>Открыть тест <ArrowUpRight size={18}/></button></article>)}</div></div></main>
 return <main className="desk tests"><div className="tests-wrap"><header><h1>{t('Тесты')}</h1><p>{['Четыре навыка. Выбери, что хочешь потренировать.','Four skills. Choose what to practise.','Төрт дағды. Қайсысын жаттықтырғың келеді?'][lang]}</p></header>
 <div className="test-grid">{cards.map(({name,Icon,color,desc,tags})=><article className="test-card" key={name} style={{'--test-color':color} as React.CSSProperties}>
 <Icon className="test-art" aria-hidden="true"/><span className="test-icon"><Icon size={25} strokeWidth={2}/></span><small>{tags}</small><h2>IELTS {name}<br className="test-break"/> Tests</h2><p>{desc[lang]}</p>
 <button onClick={()=>{if(name==='Reading')openReading(true);if(name==='Listening')openListening(true);if(name==='Writing')openWriting(true);if(name==='Speaking')openSpeaking(true)}} popoverTarget={(name==='Reading'||name==='Listening'||name==='Writing'||name==='Speaking')?undefined:'test-'+name}>{['Смотреть тесты','View tests','Тесттерді көру'][lang]}<ArrowUpRight size={18}/></button>
 <div className="test-notice" id={'test-'+name} popover="auto"><h3>IELTS {name}</h3><p>{['Тесты этого раздела появятся здесь позже.','Tests for this section will be available here later.','Бұл бөлімнің тесттері кейінірек осында пайда болады.'][lang]}</p></div>
 </article>)}</div></div></main>
}
