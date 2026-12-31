import {TestSessionProvider,useTestNavigation} from './TestSessionGuard'
import NewHome from "./NewHome"
import {readProfile,localDate,type IcyProfile} from "./profile"
import {useState,Suspense} from "react"
import Tests from "./Tests"
import Vocabulary from "./Vocabulary"
import Dashboard from "./Dashboard"
import Sidebar,{entries} from "./Sidebar"
import {useText,SettingsPage} from "./language"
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
  const directReading=new URLSearchParams(location.search).get('view')==='reading'
  const [active,setActive]=useState(directReading?entries.findIndex(([title])=>title==='Тесты'):0)
  const [previous,setPrevious]=useState(0)
  const [knowledgeTab,setKnowledgeTab]=useState(0)
  const [testSkill,setTestSkill]=useState<string | undefined>(directReading?'Reading':undefined)
  const selectSection=(id:number,skill?:string)=>{
    if(id!==active&&id!==1&&id!==2&&id!==4&&id!==6)guard.exit(()=>{setTestSkill(skill);if(id===7)setPrevious(active);setActive(id)})
  }
  const title=active===7?"Настройки":entries[active][0]
  return <section className="start with-rail">
    <Sidebar active={active} select={selectSection}/>
    <NewHome navigate={selectSection} profile={profile} active={title==="Главная"}/>
    <Suspense fallback={<main className="desk pending" role="status"><p>{t("Загрузка…")}</p></main>}>{active===7?<SettingsPage onBack={()=>selectSection(previous)}/>:title==="База знаний" ? <>
      <LiquidGlassTabBar items={knowledgeTabs} active={knowledgeTab} onSelect={setKnowledgeTab}/>
      <main key={knowledgeTab} className="lessons" aria-label={t(knowledgeTabs[knowledgeTab].title)}>
        <header className="knowledge-heading"><h1>{t("База знаний")}</h1></header>
        <Folders materials={knowledgeTab===1}/>
      </main>
    </> : title==="Главная" ? null : title==="Статистика" ? <Dashboard key={title} showProgress={title==="Статистика"} goHome={()=>selectSection(0)}/> : title==="Тесты" ? <Tests initialSkill={testSkill}/> : title==="Словарь" ? <Vocabulary/> :
      <main className="pending"><h1>{t(title)}</h1><p>{t("Скоро")}</p></main>}</Suspense>
  </section>
}
