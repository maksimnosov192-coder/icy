import NewHome from "./NewHome"
import Tests from "./Tests"
import {useState} from "react"
import Welcome from "./Welcome"
import Vocabulary from "./Vocabulary"
import Sidebar,{entries} from "./Sidebar"
import {useText} from "./language"
import Dashboard from "./Dashboard"
import Runner from "./Runner"
import {LiquidGlassTabBar} from "@/components/ui/liquid-glass-tab-bar"
import Folders from "./folders"
import "./home.css"
import "./viewport.css"

const knowledgeTabs=[{title:"Уроки"},{title:"Материалы"}]

export default function Home(){
  const t=useText()
  const [welcome,setWelcome]=useState(true)
  const [leaving,setLeaving]=useState(false)
  const [active,setActive]=useState(0)
  const [knowledgeTab,setKnowledgeTab]=useState(0)
  const title=entries[active][0]
  return <><section className={"start with-rail"+(welcome?" welcome-underlay":"")+(leaving?" welcome-reveal":"")} inert={welcome}>
    <Sidebar active={active} select={setActive}/>
    {title==="База знаний" ? <>
      <LiquidGlassTabBar items={knowledgeTabs} active={knowledgeTab} onSelect={setKnowledgeTab}/>
      <main key={knowledgeTab} className="lessons" aria-label={t(knowledgeTabs[knowledgeTab].title)}>
        <header className="knowledge-heading"><h1>{t("База знаний")}</h1></header>
        <Folders materials={knowledgeTab===1}/>
      </main>
    </> : title==="Главная" ? <NewHome navigate={setActive}/> : title==="Статистика" ? <Dashboard key={title} showProgress={title==="Статистика"} goHome={()=>setActive(0)}/> : title==="Тесты" ? <Tests/> : title==="Словарь" ? <Vocabulary/> : title==="Игры" ? <Runner/> :
      <main className="pending"><h1>{t(title)}</h1><p>{t("Скоро")}</p></main>}
  </section>{welcome&&<Welcome leaving={leaving} enter={()=>setLeaving(true)} done={()=>{setWelcome(false);setLeaving(false)}}/>}</>
}
