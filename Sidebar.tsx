import GlassSelection from "./components/ui/glass-selection"
import {House,FileCheck2,TrendingUp,Languages,Bot,LibraryBig,Gamepad2} from "lucide-react"
import {useText,NavigationSettings} from "./language"

import logo from "./ICY-logo-02.png"
import "./sidebar.css"

export const entries=[
  ["Главная",House],["База знаний",LibraryBig],["Игры",Gamepad2],["Тесты",FileCheck2],["Статистика",TrendingUp],
  ["Словарь",Languages],["ICY AI",Bot]
] as const

export default function Sidebar({active,select}:{active:number;select:(id:number)=>void}){
  const t=useText()
  const menuOrder=[0,3,5,2,1,4,6] as const
  const content=<>
    <header>
      <strong className="rail-brand">
        <img src={logo} alt=""/>
        <span>ICY</span>
      </strong>
    </header>
    <GlassSelection instant value={active} selector="button[aria-current=page]"/>
    <nav aria-label={t("Меню")}>
      {menuOrder.map(index=>{
        const [title,Icon]=entries[index]
        const pending=index===1||index===2||index===4||index===6
        return <button aria-label={t(title)} title={t(title)+(pending?" · "+t("Скоро"):"")} key={title} data-game-coming={index===2||undefined} disabled={pending} aria-current={active===index?"page":undefined}
          onClick={()=>select(index)}>
          <span className="disc"><Icon size={19} strokeWidth={1.8}/></span><span className="item-name">{t(title)}</span>
          {pending&&<small>{t("Скоро")}</small>}
        </button>
      })}
    </nav>
    <NavigationSettings active={active===7} onSettings={()=>select(7)}/>
  </>
  return <aside className="rail" data-open="true"><div className="rail-surface" aria-hidden="true"/>{content}</aside>
}
