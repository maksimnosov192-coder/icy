import QuestionTypeMenu from "./components/ui/question-type-menu"
import GlassSelection from "./components/ui/glass-selection"
import {useState,useRef,useLayoutEffect,useTransition} from "react"
import {useContext} from 'react'
import {BookOpen,Headphones,PenLine,Mic} from 'lucide-react'
import {Lang,useText} from './language'
import {type QuestionType} from './lib/questionGroups'
import './tests.css'
import Speaking from "./Speaking"
import Writing from "./Writing"
import Reading from "./Reading"
import {preloadExam} from "./lib/examAssets"
const cards=[
 {name:'Reading',Icon:BookOpen,color:'#00C8B2',desc:['Тренируй понимание текста, поиск деталей и работу с разными типами вопросов.','Practise understanding texts, finding details and answering different question types.','Мәтінді түсіну, мәліметтерді табу және сұрақ түрлерімен жұмыс істеу.'],tags:'Academic · General Training'},
 {name:'Listening',Icon:Headphones,color:'#FF3B45',desc:['Развивай навыки аудирования и учись замечать важные детали в записи.','Build your listening skills and learn to catch important details in recordings.','Тыңдау дағдысын дамытып, аудиодағы маңызды мәліметтерді байқауды үйрен.'],tags:'Parts 1–4'},
 {name:'Writing',Icon:PenLine,color:'#65C800',desc:['Практикуй описание графиков, структуру эссе и аргументацию своих идей.','Practise describing charts, structuring essays and supporting your ideas.','Графиктерді сипаттау, эссе құру және ойыңды дәлелдеуді жаттықтыр.'],tags:'Task 1 · Task 2'},
 {name:'Speaking',Icon:Mic,color:'#FFB800',desc:['Учись разворачивать ответы, говорить увереннее и раскрывать тему.','Develop your answers, speak with confidence and explore each topic.','Жауаптарыңды кеңейтіп, сенімді сөйлеп, тақырыпты ашуды үйрен.'],tags:'Parts 1–3'}
]
function attemptLabel(skill:string,year:number,test:number,practiceType?:QuestionType){
 if(skill==="Reading"||skill==="Listening")return practiceType?"Открыть практику":"Открыть тест"
 const key = skill==='Speaking' ? 'icy-speaking-session' : skill==='Writing' ? 'icy-writing' : 'icy-'+skill.toLowerCase()+'-timed'
 try {
  const attempt = JSON.parse(localStorage.getItem(key+'-'+year+'-'+test+(practiceType?'-practice-'+practiceType:''))||'null')
  if(attempt?.finished)return 'Посмотреть результат'
 } catch {}
 return practiceType?'Открыть практику':'Открыть тест'
}
export default function Tests({initialSkill}:{initialSkill?:string}){
 const [reading,openReading]=useState(initialSkill==='Reading')
 const [speaking,openSpeaking]=useState(initialSkill==='Speaking')
 const [writing,openWriting]=useState(initialSkill==='Writing')
 const [listening,openListening]=useState(initialSkill==='Listening')
 const [selected,selectTest]=useState<number|null>(null)
 const [,startTransition]=useTransition()
 const [loading,setLoading]=useState<number|null>(null)
 const [loadError,setLoadError]=useState(false)
 const requestVersion=useRef(0)
 const [year,setYear]=useState(()=>{
  const edition=Number(new URLSearchParams(location.search).get('edition'))
  return initialSkill==='Reading' && [16,17,18,19,20,21].includes(edition)?edition:21
 })
 const [practiceType,setPracticeType]=useState<QuestionType | undefined>()
 const catalogue=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{catalogue.current?.scrollTo({top:0,left:0,behavior:"instant"})},[reading,listening,writing,speaking,year,selected])
 const lang=useContext(Lang),t=useText()
 useLayoutEffect(()=>{requestVersion.current++;setLoading(null);setLoadError(false);return()=>{requestVersion.current++}},[reading,listening,writing,speaking,year,practiceType])
 async function openExam(skill:string,n:number){
  const revision=++requestVersion.current
  setLoading(n);setLoadError(false)
  try {
   await preloadExam(skill,year,n)
   if(requestVersion.current!==revision)return
   startTransition(()=>selectTest(n))
  } catch {
   if(requestVersion.current===revision)setLoadError(true)
  } finally {if(requestVersion.current===revision)setLoading(null)}
 }

 if(speaking&&selected)return <Speaking key={year+'-'+selected} year={year} test={selected} back={()=>selectTest(null)}/>
 if(writing&&selected)return <Writing key={year+'-'+selected} year={year} test={selected} back={()=>selectTest(null)}/>
 if((reading||listening)&&selected)return <Reading key={(listening?"l":"r")+year+"-"+selected+"-"+(practiceType??"full")} practiceType={listening?undefined:practiceType} year={year} listening={listening} test={selected} back={()=>selectTest(null)}/>
 const activeCard=cards.find(card=>card.name===(speaking?'Speaking':writing?'Writing':listening?'Listening':'Reading'))!
 const ActiveIcon=activeCard.Icon
 if(reading||listening||writing||speaking)return <main ref={catalogue} className="desk tests" ><div className="tests-wrap"><button className="icy-pill" onClick={()=>{openReading(false);openListening(false);openWriting(false);openSpeaking(false);setYear(21);setPracticeType(undefined)}}>← {t('Тесты')}</button><header><h1>IELTS {speaking?"Speaking":writing?"Writing":listening?"Listening":"Reading"} Tests</h1><div className="test-catalog-controls"><div className="test-edition-filter"><QuestionTypeMenu value={String(year)} onChange={value=>setYear(Number(value))} label={t('Сборник Cambridge')} caption="Cambridge IELTS · Academic" options={(reading?[21,20,19,18,17,16]:listening?[21,20,19,18]:[21,20]).map(value=>({value:String(value),title:'Cambridge '+value,detail:'Academic'}))}/></div>{reading&&<QuestionTypeMenu value={practiceType} onChange={setPracticeType}/>}</div></header><div className="test-grid test-edition-grid">{[1,2,3,4].map(n=><article className="test-card" key={year+'-'+n} style={{'--test-color':activeCard.color} as React.CSSProperties}><span className="test-icon"><ActiveIcon/></span><h2>{speaking?"Speaking":writing?"Writing":listening?"Listening":"Reading"} Test {n}</h2><button aria-busy={loading===n||undefined} onPointerEnter={()=>void preloadExam(activeCard.name,year,n).catch(()=>{})} onFocus={()=>void preloadExam(activeCard.name,year,n).catch(()=>{})} onPointerDown={()=>void preloadExam(activeCard.name,year,n).catch(()=>{})} onClick={()=>void openExam(activeCard.name,n)}>{t(attemptLabel(activeCard.name,year,n,reading?practiceType:undefined))}</button></article>)}</div>{loadError&&<p role="alert">{["Не удалось открыть тест. Попробуй ещё раз.","Could not open the test. Please try again.","Тест ашылмады. Қайталап көр."][lang]}</p>}</div></main>
 return <main ref={catalogue} className="desk tests"><div className="tests-wrap"><header><h1>{t('Тесты')}</h1></header>
 <div className="test-grid">{cards.map(({name,Icon,color,desc,tags})=><article className="test-card" key={name} style={{'--test-color':color} as React.CSSProperties}>
 <span className="test-icon"><Icon size={25} strokeWidth={2}/></span><h2>IELTS {name}<br className="test-break"/> Tests</h2>
 <button onClick={()=>{if(name==='Reading')openReading(true);if(name==='Listening')openListening(true);if(name==='Writing')openWriting(true);if(name==='Speaking')openSpeaking(true)}} popoverTarget={(name==='Reading'||name==='Listening'||name==='Writing'||name==='Speaking')?undefined:'test-'+name}>{['Посмотреть тесты','View tests','Тесттерді көру'][lang]}</button>
 <div className="test-notice" id={'test-'+name} popover="auto"><h3>IELTS {name}</h3><p>{['Тесты этого раздела появятся здесь позже.','Tests for this section will be available here later.','Бұл бөлімнің тесттері кейінірек осында пайда болады.'][lang]}</p></div>
 </article>)}</div></div></main>
}

