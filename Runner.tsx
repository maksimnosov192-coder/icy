import {useContext,useEffect,useState} from "react"
import {ArrowLeft,ArrowRight,Heart} from "lucide-react"
import {Lang} from "./language"
import mascot from "./speaking-mascot.json"
import "./runner.css"

const questions=[
 {text:"She ___ to school every day.",choices:["goes","go"],answer:0},
 {text:"I have lived here ___ 2020.",choices:["for","since"],answer:1},
 {text:"This book is ___ than the film.",choices:["more interesting","most interesting"],answer:0},
 {text:"There isn't ___ milk left.",choices:["some","any"],answer:1},
 {text:"If it rains, we ___ stay inside.",choices:["will","would"],answer:0},
 {text:"They ___ dinner when I called.",choices:["were having","have had"],answer:0},
 {text:"She's interested ___ science.",choices:["on","in"],answer:1},
 {text:"The report ___ yesterday.",choices:["was published","has publish"],answer:0}
] as const
type Run={round:number;lives:number;score:number;choice:0|1|null}
const start:Run={round:0,lives:3,score:0,choice:null}

export default function Runner(){
 const lang=useContext(Lang)
 const words=(...labels:string[])=>labels[lang]
 const [selected,setSelected]=useState(false)
 const [run,setRun]=useState<Run>()
 const question=questions[(run?.round??0)%questions.length]
 const swapped=Math.floor((run?.round??0)/questions.length)%2===1
 const answer=swapped?1-question.answer:question.answer
 const choices=swapped?[question.choices[1],question.choices[0]]:question.choices
 const hit=run?.choice!==null&&run?.choice!==undefined&&run.choice!==answer
 function choose(side:0|1){
  setRun(current=>{
   if(!current||current.lives===0||current.round>=10||current.choice!==null)return current
   return {...current,choice:side,lives:current.lives-Number(side!==answer),score:current.score+Number(side===answer)}
  })
 }
 useEffect(()=>{
  if(!run||run.choice===null)return
  const timer=window.setTimeout(()=>setRun(current=>current?{...current,choice:null,round:current.round+1}:current),780)
  return ()=>window.clearTimeout(timer)
 },[run])
 useEffect(()=>{
  function onKey(event:KeyboardEvent){
   if(event.repeat||event.altKey||event.ctrlKey||event.metaKey||!run?.lives||run.round>=10||run.choice!==null)return
   if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
    event.preventDefault()
    choose(event.key==="ArrowLeft"?0:1)
   }
  }
  window.addEventListener("keydown",onKey)
  return ()=>window.removeEventListener("keydown",onKey)
 },[run,answer])
 const over=!!run&&((run.lives===0&&run.choice===null)||run.round>=10)
 if(!selected)return <main className="desk runner-library"><h1>{words("Игры","Games","Ойындар")}</h1><p>{words("Немного игры — ещё один шаг вперёд.","A little play. Another step forward.","Ойна да, алға қадам жаса.")}</p><div className="runner-catalog"><article><div className="dash-preview"><img src={mascot.image} alt="Айси"/><span>← A · B →</span></div><h2>{words("Забег Айси","Icy Dash","Айси жүгіреді")}</h2><p>{words("Ледяная трасса, два ответа и три жизни. Выбирай правильные слова и помоги Айси пройти 10 ворот.","An icy track, two answers and three lives. Help Icy clear 10 gates.","Мұзды жол, екі жауап және үш өмір. Айсиге 10 қақпадан өтуге көмектес.")}</p><button onClick={()=>{setSelected(true);setRun(undefined)}}>{words("Играть","Play","Ойнау")} →</button></article><article className="runner-coming"><span>✦</span><h2>{words("Новые игры","More games","Жаңа ойындар")}</h2><p>{words("Скоро здесь появятся новые способы практиковать английский.","More ways to practise English are coming soon.","Ағылшын тілін жаттықтырудың жаңа жолдары жақында шығады.")}</p><small>{words("Скоро","Coming soon","Жақында")}</small></article></div></main>
 return <main className="desk runner game-session"><div className="dash-landscape" aria-hidden="true"><svg viewBox="0 0 1600 1000" preserveAspectRatio="none"><defs><linearGradient id="dash-sky" x2="0" y2="1"><stop stopColor="#080f20"/><stop offset="1" stopColor="#24567b"/></linearGradient><linearGradient id="dash-road" x2="0" y2="1"><stop stopColor="#2c6086"/><stop offset="1" stopColor="#0a162b"/></linearGradient></defs><path fill="url(#dash-sky)" d="M0 0h1600v1000H0z"/><path fill="#173453" d="M0 510 120 380 205 420 285 310 370 390 470 350 630 460 710 410 800 500 1010 335 1090 400 1180 280 1340 400 1480 300 1600 365V1000H0z"/><path fill="#3e6785" d="m120 380-70 90 125-40 110-120-25 95-55 15zm1060-100-90 120 75-28 29-34 70 28zm300 20-140 150 120-80 45-31 95 26z"/><path fill="#102a43" d="m0 560 440-150 270 95 90-35 180-65 620 180v415H0z"/><path fill="url(#dash-road)" d="m730 435 140 0 500 565H210z"/><path fill="none" stroke="#65cafa" strokeOpacity=".38" strokeWidth="4" d="M730 435 210 1000m660-565 500 565"/><path fill="none" stroke="#9bdbfa" strokeOpacity=".25" strokeDasharray="12 20" strokeWidth="2" d="M800 440v560"/>{[0,1,2,3,4,5].map(i=><g key={i} transform={`translate(${i%2?1510:0} ${510+Math.floor(i/2)*150}) scale(${i%2?-1:1} 1)`}><path fill="#315d83" d="m0 30 95-70 90 140-130 110L0 160z"/><path fill="#6cabc7" d="m0 30 95-70-40 250L0 160z"/><path fill="none" stroke="#9ad7e7" strokeOpacity=".5" strokeWidth="3" d="m95-40-40 150"/></g>)}</svg><div className="dash-aurora"/>{Array.from({length:42},(_,i)=><i className="dash-star" key={i} style={{left:(i*37%100)+"%",top:(i*23%70)+"%",opacity:.15+(i%5)/10}}/>)}</div>
 <header className="dash-header"><button onClick={()=>{setSelected(false);setRun(undefined)}}>← {words("Игры","Games","Ойындар")}</button><h1>{words("Забег Айси","Icy Dash","Айси жүгіреді")}</h1><div className="dash-stats"><span>{String(Math.min((run?.round??0)+1,10)).padStart(2,"0")} / 10</span><div className="runner-hearts" aria-label={words("Жизни","Lives","Өмір")+" "+(run?.lives??3)}>{[0,1,2].map(i=><Heart key={i} size={27} fill={i<(run?.lives??3)?"currentColor":"none"}/>)}</div></div></header>
 <section className="dash-playfield"><div className="runner-question">{run&&!over?<><p>{words("Вставь слово","Fill in the blank","Бос орынды толтыр")}</p><h2 lang="en">{question.text.split("___")[0]}<span className="dash-blank" aria-label="Пропущенное слово"/>{question.text.split("___")[1]}</h2><div className="dash-progress" aria-label={`${run.round} / 10`}>{Array.from({length:10},(_,i)=><i key={i} data-done={i<=run.round}/>)}</div></>:<><p>{words("Практикуй английский с Айси","Practise English with Icy","Айсимен ағылшын тілін үйрен")}</p><h2>{over?words("Забег окончен","Run complete","Жүгіру аяқталды"):words("Навстречу новым словам","Run towards new words","Жаңа сөздерге қарай")}</h2><p className="dash-intro">{over?words("Правильных ответов","Correct answers","Дұрыс жауаптар")+` · ${run.score} / ${Math.min(run.round,10)}`:words("Выбирай правильные ворота мышью или стрелками ← →. У тебя 3 жизни.","Choose a gate with your mouse or ← → keys. You have 3 lives.","Тінтуірмен немесе ← → пернелерімен қақпаны таңда. Сенде 3 өмір бар.")}</p></>}</div>
 <div className="dash-gates">{choices.map((choice,i)=><button key={i} className="dash-gate" disabled={!run||over||run.choice!==null} data-result={run?.choice===i?(hit?"hit":"pass"):undefined} onClick={()=>choose(i===0?0:1)}><span lang="en">{choice}</span></button>)}</div><div className="dash-mascot" data-side={run?.choice??"middle"} data-hit={hit}><img src={mascot.image} alt="Айси на ледяной дорожке"/></div>
 <div className="dash-bottom">{run&&!over?<><button disabled={run.choice!==null} onClick={()=>choose(0)}><ArrowLeft size={18}/>{words("Влево","Left","Солға")}</button><p role="status">{run.choice!==null?(hit?words("Ответ: ","Answer: ","Жауап: ")+choices[answer]:words("Отлично!","Great!","Керемет!")):""}</p><button disabled={run.choice!==null} onClick={()=>choose(1)}>{words("Вправо","Right","Оңға")}<ArrowRight size={18}/></button></>:<button className="dash-start" onClick={()=>setRun(start)}>{over?words("Сыграть ещё","Play again","Қайта ойнау"):words("Начать забег","Start run","Жүгіруді бастау")}</button>}</div></section></main>
}
