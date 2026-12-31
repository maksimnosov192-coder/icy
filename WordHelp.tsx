import {useContext,useEffect,useId,useRef,useState} from "react"
import {Lang} from "./language"
import {profileStorageKey} from "./profile"
import "./word-help.css"

const lexicon:Record<string,[string,string]>={
 cafe:["кафе","дәмхана"],"café":["кафе","дәмхана"],went:["шёл; пошёл","барды"],children:["дети","балалар"],"résumé":["резюме","түйіндеме"],resume:["возобновить; резюме","жалғастыру; түйіндеме"],
 she:["она","ол"],to:["в, к","-ға, -ге"],school:["школа","мектеп"],every:["каждый","әр"],day:["день","күн"],
 goes:["ходит","барады"],go:["идти","бару"],i:["я","мен"],have:["иметь; вспомогательный глагол","ие болу; көмекші етістік"],
 lived:["жил","тұрды"],here:["здесь","осында"],for:["для; в течение","үшін; бойы"],since:["с (момента)","-дан, -ден бері"],
 this:["этот","бұл"],book:["книга","кітап"],is:["есть, является","болып табылады"],than:["чем","қарағанда"],
 the:["определённый артикль","белгілілік артиклі"],film:["фильм","фильм"],more:["больше","көбірек"],most:["наиболее","ең"],interesting:["интересный","қызықты"],
 there:["там","онда"],"isn't":["не является; нет","емес; жоқ"],milk:["молоко","сүт"],left:["оставшийся; левый","қалған; сол"],some:["немного; некоторые","біраз; кейбір"],any:["любой; сколько-нибудь","кез келген; біршама"],
 if:["если","егер"],it:["это, оно","бұл, ол"],rains:["идёт дождь","жаңбыр жауады"],we:["мы","біз"],stay:["оставаться","қалу"],inside:["внутри","ішінде"],will:["показатель будущего времени","келер шақ көмекші етістігі"],would:["бы","шартты рай көмекші етістігі"],
 they:["они","олар"],dinner:["ужин","кешкі ас"],when:["когда","қашан"],called:["позвонил; назвал","қоңырау шалды; атады"],were:["были","болды"],having:["имеющий; принимающий","ие болып жатқан"],had:["имел","ие болды"],
 "she's":["она есть; она имеет","ол; ол ие"],interested:["заинтересован","қызығатын"],science:["наука","ғылым"],on:["на","үстінде"],in:["в","ішінде"],report:["отчёт","есеп"],yesterday:["вчера","кеше"],was:["был","болды"],published:["опубликован","жарияланған"],has:["имеет","ие"],publish:["публиковать","жариялау"],
 sustainable:["устойчивый","тұрақты"],evidence:["доказательство","дәлел"],mitigate:["смягчать","жеңілдету"],significant:["значительный","елеулі"],approach:["подход","тәсіл"],outcome:["результат","нәтиже"],inevitable:["неизбежный","болмай қоймайтын"],assess:["оценивать","бағалау"],benefit:["польза","пайда"],gradually:["постепенно","біртіндеп"],
 listening:["аудирование","тыңдалым"],reading:["чтение","оқылым"],writing:["письмо","жазылым"],speaking:["устная речь","айтылым"],
 true:["верно","дұрыс"],false:["неверно","қате"],not:["не","емес"],found:["найден","табылған"],do:["делать; вспомогательный глагол","істеу; көмекші етістік"],you:["ты; вы","сен; сіз"],prefer:["предпочитать","қалау"],studying:["учёба; изучение","оқу"],alone:["в одиночку","жалғыз"],or:["или","немесе"],with:["с","бірге"],other:["другой","басқа"],people:["люди","адамдар"]
}
export const savedWordsKey=()=>profileStorageKey("icy-saved-words-v1")
export function savedWords():string[]{
 try{return JSON.parse(localStorage.getItem(savedWordsKey())??"[]")}catch{return []}
}
export function wordTranslation(word:string,lang:number){
 if(lang===1)return word
 return lexicon[word]?.[lang===2?1:0]
}
function Word({value}:{value:string}){
 const lang=useContext(Lang)
 const id=useId(), popup=useRef<HTMLDivElement>(null)
 const trigger=useRef<HTMLButtonElement>(null)
 const [open,setOpen]=useState(false)
 useEffect(()=>{
  if(!open)return
  function reposition(){
   const button=trigger.current, panel=popup.current
   if(!button||!panel)return
   const rect=button.getBoundingClientRect()
   const width=panel.offsetWidth, height=panel.offsetHeight
   const center=rect.left+rect.width/2
   const left=Math.max(8,Math.min(center-width/2,window.innerWidth-width-8))
   const below=rect.top<height+18
   panel.style.left=left+"px"
   panel.style.top=(below?rect.bottom+10:rect.top-height-10)+"px"
   panel.style.setProperty("--drop-tip",Math.min(width-16,Math.max(16,center-left))+"px")
   panel.dataset.below=String(below)
  }
  reposition()
  window.addEventListener("resize",reposition)
  window.addEventListener("scroll",reposition,true)
  return ()=>{
   window.removeEventListener("resize",reposition)
   window.removeEventListener("scroll",reposition,true)
  }
 },[open,value])
 const word=value.normalize("NFC").toLowerCase().replaceAll("’","'")
 const translation=wordTranslation(word,lang)
 const [saved,setSaved]=useState(()=>savedWords().includes(word))
 const t=(...labels:string[])=>labels[lang]
 return <><button type="button" className="lookup-word" ref={trigger} aria-expanded={open} lang="en" popoverTarget={id} aria-label={t("Перевод","Word lookup","Аударма")+": "+value} onClick={()=>setSaved(savedWords().includes(word))}>{value}</button>
  <div className="lookup-popup" id={id} ref={popup} popover="auto" onToggle={event=>setOpen(event.newState==="open")} role="group" aria-label={value}>
    <header><strong lang="en">{value}</strong><button type="button" className="icy-pill" onClick={()=>popup.current?.hidePopover()} aria-label={t("Закрыть","Close","Жабу")}>×</button></header>
    <p>{translation??t("Перевод пока недоступен","Translation unavailable","Аудармасы әзірге қолжетімсіз")}</p>
    <button type="button" className="icy-pill" disabled={saved} onClick={()=>{
     try{localStorage.setItem(savedWordsKey(),JSON.stringify([...new Set([...savedWords(),word])])) ;setSaved(true)}catch{}
    }}>{saved?t("В словаре","In vocabulary","Сөздікте"):t("Добавить в словарь","Add to vocabulary","Сөздікке қосу")}</button>
  </div></>
}
export default function WordHelp({text}:{text:string}){
 return <>{text.split(/(\p{L}[\p{L}\p{M}]*(?:['’]\p{L}[\p{L}\p{M}]*)*)/u).map((part,i)=>i%2?<Word key={i+part} value={part}/>:part)}</>
}
