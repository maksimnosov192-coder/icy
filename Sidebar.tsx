import {type CSSProperties} from "react"
import {House,FileCheck2,TrendingUp,Languages,Bot,Rocket,LibraryBig,Gamepad2} from "lucide-react"
import {useText} from "./language"

import "./sidebar.css"

export const entries=[
  ["Главная",House],["База знаний",LibraryBig],["Игры",Gamepad2],["Тесты",FileCheck2],["Статистика",TrendingUp],
  ["Словарь",Languages],["ICY AI",Bot],
  ["Прокачка",Rocket]
] as const

export default function Sidebar({active,select}:{active:number;select:(id:number)=>void}){
  const t=useText()
  const content=<>
    <header>
      <strong>ICY</strong>

    </header>
    <nav aria-label={t("Меню")}>
      <i className="cutout" aria-hidden="true" style={{"--active-index":active} as CSSProperties}/>
      {entries.map(([title,Icon],index)=>{
        const pending=index>2&&title!=="Тесты"&&title!=="Словарь"&&title!=="Статистика"
        return <button aria-label={t(title)} title={t(title)+(pending?" · "+t("Скоро"):"")} key={title} disabled={pending} aria-current={active===index?"page":undefined}
          onClick={()=>select(index)}>
          <span className="disc"><Icon size={19} strokeWidth={1.8}/></span><span className="item-name">{t(title)}</span>
          {pending&&<small>{t("Скоро")}</small>}
        </button>
      })}
    </nav>
  </>
  return <aside className="rail" data-open="true">{content}</aside>
}
