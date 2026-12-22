import WordHelp,{savedWords,wordTranslation} from "./WordHelp"
import {useState,useContext} from "react"
import {Search} from "lucide-react"
import {Lang,useText} from "./language"
import "./vocabulary.css"

const words = [
 ["sustainable","устойчивый","səˈsteɪnəbl",80],
 ["evidence","доказательство","ˈevɪdəns",100],
 ["mitigate","смягчать","ˈmɪtɪɡeɪt",35],
 ["significant","значительный","sɪɡˈnɪfɪkənt",65],
 ["approach","подход","əˈprəʊtʃ",100],
 ["outcome","результат","ˈaʊtkʌm",45],
 ["inevitable","неизбежный","ɪnˈevɪtəbl",20],
 ["assess","оценивать","əˈses",75],
 ["benefit","польза","ˈbenɪfɪt",90],
 ["gradually","постепенно","ˈɡrædʒuəli",55]
] as const
export default function Vocabulary(){
 const t=useText(), lang=useContext(Lang)
 const [q,setQ]=useState("")
 const [filter,setFilter]=useState(0)
 const added=savedWords().filter(word=>!words.some(([existing])=>existing===word))
 const entries:[string,string,string,number][]=words.map(([word,ru,ipa,percent])=>[word,lang===0?ru:wordTranslation(word,lang)??"—",ipa,percent])
 for(const word of added)entries.push([word,wordTranslation(word,lang)??"—","",0])
 const list=entries.filter(([w,r,,p])=>(w+" "+r).includes(q.trim().toLowerCase())&&(!filter||(filter===1?p<100:p===100)))
 const [all,learning,done,search,word,translation,ipa,progress,empty]=[
 ["Все","Учу","Выучено","Найти слово или перевод","Слово","Перевод","Транскрипция","Прогресс","Ничего не найдено"],
 ["All","Learning","Learned","Find a word or translation","Word","Translation","Transcription","Progress","No matches"],
 ["Барлығы","Үйреніп жүрмін","Меңгердім","Сөзді немесе аударманы іздеу","Сөз","Аударма","Транскрипция","Үлгерім","Ештеңе табылмады"]
 ][lang]
 return <main className="desk"><div className="board vocab">
 <header><h1>{t("Словарь")} <small>{entries.length}</small></h1></header>
 <section>
 <div className="vtools"><label><Search size={17}/><input type="search" aria-label={search} placeholder={search} value={q} onChange={e=>setQ(e.target.value)}/></label>
 <div>{[all,learning,done].map((s,i)=><button key={s} aria-pressed={filter===i} onClick={()=>setFilter(i)}>{s}</button>)}</div></div>
 <div className="vrow vhead"><span>{word}</span><span>{translation}</span><span>{ipa}</span><span>{progress}</span></div>
 {list.map(([w,r,a,p])=><div className="vrow" key={w}><strong lang="en"><WordHelp text={w}/></strong><span>{r}</span><span>{a?"/"+a+"/":"—"}</span><b aria-label={progress+" "+p+"%"}><i><i style={{width:p+"%"}}/></i>{p}%</b></div>)}
 {!list.length&&<p role="status">{empty}</p>}
 </section></div></main>
}
