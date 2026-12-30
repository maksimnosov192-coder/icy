import importedPairs from './reading-answer-pairs.json'
import ListeningExamAudio,{type ExamAudioHandle} from "./ListeningExamAudio"
import listeningRich from "./listening-rich-data.json"
import RichReading, {type RichPart,type PickedAnswer} from "./RichReading"
import richData from "./reading-rich-data.json"
import ReadingPassage from "./ReadingPassage"
import format21 from "./reading-21-1-format.json"
import ReviewPassage from "./ReviewPassage"
import AnswerExplanation from "./components/ui/answer-explanation"
import SplitWorkspace from "./components/ui/split-workspace"
import TestProgress from './components/ui/test-progress'
import {useTestSession} from './TestSessionGuard'
import InlineQuestions from './InlineQuestions'
import {BookOpen,Headphones} from 'lucide-react'
import newReading from './reading-data-new.json'
import listening3 from "./listening-data-3.json"
import listening4 from "./listening-data-4.json"
import WordHelp from "./TestWords"
import {useState,useEffect,useRef} from 'react'
import data4 from './reading-data.json'
import data2 from './reading-data-2.json'
import data3 from './reading-data-3.json'
import ListeningTranscript from './ListeningTranscript'
import reviewData from './exam-review-data.json'
import readingExplanations from './reading-explanations.json'
import readingEmphasis from './reading-emphasis.json'
import {reading19Test4Data,reading19Test4Rich} from './reading19Test4'
import {questionGroups,questionTypes,type QuestionType} from './lib/questionGroups'
import './reading.css'

type ReviewSource = {
 explanations: Record<string, string>
 transcript?: string[][]
 marks?: Record<string, number[]>
}

const norm=(s:string)=>s.trim().toLowerCase().replace(/\s+/g,' ')
type Attempt={answers:string[];deadline:number|null;finished:boolean}
function readAttempt(key:string):Attempt{
 try{const a=JSON.parse(localStorage.getItem(key)||'null');if(a&&Array.isArray(a.answers)&&Number.isFinite(a.deadline))return a}catch{}
 return {answers:[],deadline:null,finished:false}
}
export default function Reading({back,test=4,listening=false,year=21,practiceType}:{back:()=>void;test?:number;listening?:boolean;year?:number;practiceType?:QuestionType}){
 const richParts = !listening&&year===19&&test===4?reading19Test4Rich:((listening?listeningRich:richData) as unknown as Record<string,RichPart[]>)[year+"-"+test]
 const formatted = !listening && year===21 && test===1
 const data=listening?(test===3?listening3:listening4):year===19&&test===4?reading19Test4Data:((newReading as Record<string,typeof data2>)[year+'-'+test] || (test===2?data2:test===3?data3:data4))
 const duration=listening?1800000:3600000
 const section=listening?"Listening":"Reading"
 const storage='icy-'+section.toLowerCase()+'-timed-'+year+'-'+test+(practiceType?'-practice-'+practiceType:'')
 const audioRef=useRef<ExamAudioHandle>(null)
 const audioKey=storage+'-audio-full'
 const source: ReviewSource | undefined = (reviewData as Record<string, ReviewSource>)[section.toLowerCase()+'-'+year+'-'+test]
 const readingReview=(readingExplanations as Record<string,{explanations:Record<string,string>;sources:{title:string;url:string}[]}>)[`reading-${year}-${test}`]
 const emphasis=(readingEmphasis as Record<string,string[]>)[year+'-'+test]
 const bounds=listening?[0,10,20,30,40]:[0,13,26,40]
 const questionsByPart=data.parts.map((item,index)=>{
  if (!practiceType) return Array.from({length:bounds[index+1]-bounds[index]},(_,n)=>bounds[index]+n)
  return questionGroups(item.questions,bounds[index],bounds[index+1])
   .filter(group=>group.type===practiceType)
   .flatMap(group=>Array.from({length:group.to-group.from},(_,n)=>group.from+n))
 })
 const availableParts=questionsByPart.map((questions,index)=>questions.length?index:-1).filter(index=>index!==-1)
 const questionIndices=questionsByPart.flat()
 const [part,setPart]=useState(availableParts[0]??0)
 const rich=richParts?.[part]
 const [pickedAnswer,setPickedAnswer]=useState<PickedAnswer>(null)
 const [showTranscript,setShowTranscript]=useState(true)
 const [focused,setFocused]=useState(0)
 const [mobilePane,setMobilePane]=useState<"passage"|"questions">("passage")
 const [selectedReviewPart,setSelectedReviewPart]=useState(0)
 const [reviewFilter,setReviewFilter]=useState<"all"|"wrong"|"skipped">("all")
 const [attempt,setAttempt]=useState<Attempt>(()=>readAttempt(storage))
 const [now,setNow]=useState(Date.now())
 const expired=attempt.deadline!==null&&now>=attempt.deadline
 const result=attempt.finished||expired
 const answers=attempt.answers
 const setAnswers=(fn:string[]|((a:string[])=>string[]))=>setAttempt(a=>{
  if(a.deadline&&Date.now()>=a.deadline)return {...a,finished:true}
  return {...a,answers:typeof fn==='function'?fn(a.answers):fn}
 })
 const complete=()=>{const saved={...attempt,finished:true};try{localStorage.setItem(storage,JSON.stringify(saved))}catch{}setAttempt(saved)}
 const guard=useTestSession(attempt.deadline!==null&&!result,section+' Test '+test,complete)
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
  const pairStart = !listening ? (importedPairs as Record<string,number[]>)[year+'-'+test]?.find(start=>n===start||n===start+1) : undefined
  if(pairStart!==undefined){
    const value=norm(answers[n]||'')
    return data.keys[n].split('|').some(key=>norm(key)===value)&&(n===pairStart||value!==norm(answers[pairStart]||''))
  }
  if(!listening&&year===21&&test===2&&(n===19||n===20)){
   const pair=[norm(answers[19]||''),norm(answers[20]||'')];const value=pair[n-19]
   return ['b','d'].includes(value)&&(n===19||value!==pair[0])
  }
  if(!listening&&year===20&&(test===2||test===3)){
   const pairs=test===2?[22,24]:[19,21];const first=pairs.find(i=>n===i||n===i+1)
   if(first!==undefined){const value=norm(answers[n]||'');return data.keys[n].toLowerCase().split('|').includes(value)&&(n===first||value!==norm(answers[first]||''))}
  }
  if(listening){
   const pairs=test===3?[10,12,20,22]:[10,12]
   const first=pairs.find(i=>n===i||n===i+1)
   if(first!==undefined){const value=norm(answers[n]||'');return data.keys[n].toLowerCase().split('|').includes(value)&&(n===first||value!==norm(answers[first]||''))}
  }
  return data.keys[n].split('|').some(k=>norm(k)===norm(answers[n]||''))
 }
 const examAudio=listening?<ListeningExamAudio ref={audioRef} test={test} storageKey={audioKey} active={Boolean(attempt.deadline)&&!result}/>:null
 if(!attempt.deadline)return <main className={"desk reading"+(attempt.deadline?" test-session reading-workspace"+(listening?" is-listening":" is-reading"):"")}>{examAudio}<button onClick={()=>guard.exit(back)}>← {section} Tests</button><section className="reading-start"><small>CAMBRIDGE IELTS {year} · ACADEMIC</small><h1>{section} Test {test}</h1><p>{practiceType?`${questionTypes[practiceType]} · ${questionIndices.length} вопросов`:listening?"4 части · 40 вопросов · 30 минут":"3 части · 40 вопросов · 60 минут"}</p><p>После запуска начнётся обратный отсчёт. Когда время истечёт, ответы будут проверены автоматически. Можно завершить тест раньше.</p>{questionIndices.length?<button onClick={async()=>{if(listening&&!(await audioRef.current?.start()))return;setNow(Date.now());setAttempt({answers:[],deadline:Date.now()+duration,finished:false})}}>{practiceType?'Начать практику':'Начать тест'}</button>:<p>В этом тесте нет вопросов выбранного типа. Вернись к списку и выбери другой тест.</p>}</section></main>
 const review = result ? questionIndices.map(index => ({
  key: data.keys[index], index, answer: answers[index]?.trim() || '',
  status: !answers[index]?.trim() ? 'skipped' : correct(index) ? 'correct' : 'wrong'
 })) : []
 const correctCount = review.filter(row => row.status === 'correct').length
 const wrongCount = review.filter(row => row.status === 'wrong').length
 const skippedCount = review.length - correctCount - wrongCount
 const reviewTabs = [
  {id:'all', label:'Все вопросы', count:review.length},
  {id:'wrong', label:'С ошибками', count:wrongCount},
  {id:'skipped', label:'Пропущенные', count:skippedCount},
 ] as const
 const visibleReview = review.filter(row => reviewFilter === 'all' || row.status === reviewFilter)
 const reviewParts=availableParts
 const reviewPart=reviewParts.includes(selectedReviewPart)?selectedReviewPart:reviewParts[0]??0
 const rows=listening?visibleReview:visibleReview.filter(q=>q.index>=bounds[reviewPart]&&q.index<bounds[reviewPart+1])
 const start=bounds[part],end=bounds[part+1]
 return <main className={"desk reading"+(attempt.deadline?" test-session reading-workspace"+(listening?" is-listening":" is-reading"):"")}>{examAudio}<header className="reading-top">
  <div className="reading-heading-group"><button className="icy-pill" onClick={()=>guard.exit(back)}>← К тестам</button><span className="reading-skill-icon">{listening?<Headphones/>:<BookOpen/>}</span><div className="reading-title"><h1><WordHelp text={'Academic '+section}/></h1><p>Cambridge IELTS {year} · Test {test}</p></div></div>
  {!result&&<strong className="reading-timer" role="timer" aria-label="Осталось времени">{timer}</strong>}
  {result&&<div className="reading-header-actions"><div className="reading-status"><span>Ответы <b>{questionIndices.filter(index=>answers[index]?.trim()).length}</b> / {questionIndices.length}</span></div></div>}
 </header>
 {result?<section className="reading-results exam-review">
  <header className="exam-review-summary">
   <div className="exam-review-heading">
    <div><p>{expired?'Время вышло':'Тест завершён'}</p><h2>Результат</h2><strong className="review-score">{correctCount}<small> / {review.length}</small></strong></div>
    <button className="exam-review-retry" onClick={()=>{setAttempt({answers:[],deadline:null,finished:false});setPart(availableParts[0]??0);setMobilePane('passage');setReviewFilter('all');setSelectedReviewPart(0);setShowTranscript(true);setFocused(0);try{localStorage.removeItem(audioKey)}catch{}}}>Пройти ещё раз</button>
   </div>
   <div className="exam-review-stats">
    <span><b>{correctCount}</b> Верно</span>
    <span><b>{wrongCount}</b> С ошибкой</span>
    <span><b>{skippedCount}</b> Пропущено</span>
   </div>
  </header>
  {listening&&source?.transcript&&source.marks&&<div className="transcript-entry">
   <button aria-expanded={showTranscript} onClick={()=>setShowTranscript(value=>!value)}>{showTranscript?'Скрыть транскрипт':'Открыть транскрипт и разбор'}</button>
   {showTranscript&&<ListeningTranscript transcript={source.transcript} marks={source.marks} explanations={source.explanations} keys={data.keys}/>}
  </div>}
  <div className="exam-review-filters" role="group" aria-label="Фильтр вопросов">
   {reviewTabs.map(tab=><button type="button" key={tab.id} aria-pressed={reviewFilter===tab.id} onClick={()=>setReviewFilter(tab.id)}>{tab.label} <span>{tab.count}</span></button>)}
  </div>
  {listening&&visibleReview.length===0&&<p role="status">В этой категории нет вопросов.</p>}
  {!listening&&reviewParts.length>0&&<section className="listening-review reading-text-review">
   <h3>Текст и ответы</h3>
   <div className="transcript-parts" role="group" aria-label="Части текста">
    {reviewParts.map(i=><button type="button" key={i} aria-pressed={i===reviewPart} onClick={()=>setSelectedReviewPart(i)}>Часть {i+1}</button>)}
   </div>
   <div className="transcript-columns" key={reviewPart}>
    <ReviewPassage part={reviewPart+1} rich={richParts?.[reviewPart]?.passage} text={data.parts[reviewPart].passage} questions={rows.map(({index,key})=>({number:index+1,answer:key,explanation:readingReview?.explanations[index+1]??'',citation:source?.explanations[index+1]}))} onQuestion={n=>document.querySelector<HTMLButtonElement>('#reading-review-'+n+' .answer-explanation-button')?.click()}/>
    <div className="listening-explanations">
     {rows.length===0&&<p role="status">В этой части нет вопросов выбранной категории.</p>}
     {rows.map(({key,index,answer,status})=><article key={index} id={'reading-review-'+(index+1)}>
      <p className="transcript-answer-label">{index+1}. {key.replaceAll('|',' / ')}</p>
      <AnswerExplanation question={index+1} answer={key.replaceAll('|',' / ')}>
       <p>Твой ответ — {answer||'нет ответа'}{answer&&(status==='correct'?' · верно':' · неверно')}</p>
       {readingReview?.explanations[index+1]?<p lang="ru">{readingReview.explanations[index+1]}</p>:source?.explanations[index+1]?<blockquote lang="en">{source.explanations[index+1]}</blockquote>:<p>Для этого вопроса пока нет сверенного объяснения.</p>}
      </AnswerExplanation>
     </article>)}
    </div>
   </div>
  </section>}
  {listening&&rows.map(({key,index,answer,status})=><article className="exam-review-row" key={index} data-status={status}>
   <div className="review-row-heading"><span className="review-question-number">{index+1}</span><span>{status==='correct'?'Верно':status==='skipped'?'Пропущено':'Неверно'}</span></div>
   <div className="review-answer-pair"><span>Твой ответ</span><span lang={answer?'en':undefined}>{answer||'Нет ответа'}</span></div>
   <div className="review-answer-pair is-correct-answer"><span>Правильный ответ</span><strong lang="en">{key.replaceAll('|',' / ')}</strong></div>
  </article>)}
 </section>:<><TestProgress leading={<div className="reading-question-nav" role="group" aria-label="Номера вопросов">{questionsByPart[part].map(n=>{return <button key={n} aria-label={'К вопросу '+(n+1)+(answers[n]?.trim()?' — ответ заполнен':'')} aria-current={focused===n?'step':undefined} data-answered={Boolean(answers[n]?.trim())} onClick={()=>{setFocused(n);if(!listening)setMobilePane('questions');requestAnimationFrame(()=>{const el=document.getElementById('question-'+(n+1));el?.scrollIntoView({block:'center',behavior:'smooth'});(el?.querySelector<HTMLElement>('input,select')??el?.parentElement?.querySelector<HTMLElement>('input,select'))?.focus()})}}>{n+1}</button>})}</div>} label="Части теста" active={part} steps={availableParts.map(i=>({id:i,label:'Part '+(i+1),completed:questionsByPart[i].length>0&&questionsByPart[i].every(n=>Boolean(answers[n]?.trim())),detail:listening?(i*10+1)+'–'+(i*10+10):['1–13','14–26','27–40'][i]}))} onSelect={setPart} trailing={<div className="exam-progress-actions"><div className="reading-status"><span>Ответы <b>{questionIndices.filter(index=>answers[index]?.trim()).length}</b> / {questionIndices.length}</span></div>{!result&&<button className="test-submit-top" onClick={guard.finish}>Завершить тест</button>}</div>}/>{!listening&&<div className="mobile-reading-switch" role="group" aria-label="Панель Reading"><button aria-pressed={mobilePane==="passage"} onClick={()=>setMobilePane("passage")}>Текст</button><button aria-pressed={mobilePane==="questions"} onClick={()=>setMobilePane("questions")}>Вопросы</button></div>}<SplitWorkspace resetKey={part} storageKey="icy-reading-split-ratio" disabled={listening} mobilePane={listening?undefined:mobilePane} className={"reading-columns"+(listening?" listening-columns":"")}><section className="reading-passage">{rich?<RichReading picked={pickedAnswer} onPick={setPickedAnswer} part={rich} passage answers={answers} onAnswer={(n,value)=>setAnswers(old=>{const a=[...old];a[n]=value;return a})} onFocus={setFocused} raw={data.parts[part].questions} start={start} end={end}/>:formatted?<ReadingPassage passage={format21.passages[part]}/>:<pre><WordHelp text={data.parts[part].passage} emphasis={emphasis}/></pre>}</section><section className="reading-question-panel">{rich?<RichReading picked={pickedAnswer} onPick={setPickedAnswer} key={part} part={rich} answers={answers} onAnswer={(n,value)=>setAnswers(old=>{const a=[...old];a[n]=value;return a})} onFocus={setFocused} type={practiceType} raw={data.parts[part].questions} start={start} end={end}/>:<InlineQuestions key={part} type={practiceType} emphasis={emphasis} formatted={formatted} text={formatted?format21.questions[part]:data.parts[part].questions} start={start} end={end} answers={answers} onFocus={setFocused} onAnswer={(n,value)=>setAnswers(old=>{const a=[...old];a[n]=value;return a})}/>}</section></SplitWorkspace></>}
 </main>
}
