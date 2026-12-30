import {TestSessionProvider,useTestNavigation} from './TestSessionGuard'
import NewHome from "./NewHome"
import {readProfile,localDate,type IcyProfile} from "./profile"
import Tests from "./Tests"
import {useState} from "react"
import Vocabulary from "./Vocabulary"
import Sidebar,{entries} from "./Sidebar"
import {useText,SettingsPage} from "./language"
import Dashboard from "./Dashboard"
import Runner from "./Runner"
import {LiquidGlassTabBar} from "@/components/ui/liquid-glass-tab-bar"
import Folders from "./folders"
import "./home.css"
import "./viewport.css"

const knowledgeTabs=[{title:"Уроки"},{title:"Материалы"}]

export default function Home(){return <TestSessionProvider><HomeContent/></TestSessionProvider>}
function HomeContent(){
  const guard=useTestNavigation()
  const [profile]=useState<IcyProfile>(()=>readProfile()??{id:"anonymous",name:"Гость",examDate:localDate(),targetScore:7,currentScore:null,reason:"",startedAt:localDate()})
  const t=useText()
  const directRacing=new URLSearchParams(location.search).get('game')==='speak-racing'
  const directGames=new URLSearchParams(location.search).get('view')==='games'
  const directReading=new URLSearchParams(location.search).get('view')==='reading'
  const [active,setActive]=useState(directReading?entries.findIndex(([title])=>title==='Тесты'):directRacing||directGames?2:0)
  const [previous,setPrevious]=useState(0)
  const [knowledgeTab,setKnowledgeTab]=useState(0)
  const [testSkill,setTestSkill]=useState<string | undefined>(directReading?'Reading':undefined)
  const selectSection=(id:number,skill?:string)=>{
    if(id!==active)guard.exit(()=>{setTestSkill(skill);if(id===7)setPrevious(active);setActive(id)})
  }
  const title=active===7?"Настройки":entries[active][0]
  return <section className="start with-rail">
    <Sidebar active={active} select={selectSection}/>
    {active===7?<SettingsPage onBack={()=>selectSection(previous)}/>:title==="База знаний" ? <>
      <LiquidGlassTabBar items={knowledgeTabs} active={knowledgeTab} onSelect={setKnowledgeTab}/>
      <main key={knowledgeTab} className="lessons" aria-label={t(knowledgeTabs[knowledgeTab].title)}>
        <header className="knowledge-heading"><h1>{t("База знаний")}</h1></header>
        <Folders materials={knowledgeTab===1}/>
      </main>
    </> : title==="Главная" ? <NewHome navigate={selectSection} profile={profile}/> : title==="Статистика" ? <Dashboard key={title} showProgress={title==="Статистика"} goHome={()=>selectSection(0)}/> : title==="Тесты" ? <Tests initialSkill={testSkill}/> : title==="Словарь" ? <Vocabulary/> : title==="Игры" ? <Runner/> :
      <main className="pending"><h1>{t(title)}</h1><p>{t("Скоро")}</p></main>}
  </section>
}
