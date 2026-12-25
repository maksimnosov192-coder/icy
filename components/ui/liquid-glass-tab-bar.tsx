import GlassSelection from "./glass-selection"
import {useText} from "../../language"
import "./liquid.css"

type Props={items:{title:string}[];active:number;onSelect:(index:number)=>void}
export function LiquidGlassTabBar({items,active,onSelect}:Props){
  const t=useText()
  return <nav className="liquid" aria-label={t("Разделы")}>
    <GlassSelection value={active}/>{items.map(({title},i)=><button key={title} aria-pressed={active===i}
      onClick={()=>onSelect(i)}>{t(title)}</button>)}
  </nav>
}
