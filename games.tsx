import {useText} from "./language"
import {Puzzle, Timer, Copy, AudioLines} from "lucide-react"

const games = [
  {title:"Собери слово",Icon:Puzzle,color:"#6274ff"},
  {title:"Найди пару",Icon:Copy,color:"#12ceae"},
  {title:"На слух",Icon:AudioLines,color:"#ff669b"},
  {title:"Блиц",Icon:Timer,color:"#ff982e"}
]

export default function Games(){
  const t=useText()
  return <main className="games" aria-label={t("Игры")}>
    <ul>
      {games.map(({title,Icon,color},index)=>
        <li key={title} style={{animationDelay:index*90+"ms"}}>
          <span style={{backgroundColor:color}} aria-hidden="true"/>
          <div><Icon aria-hidden="true" strokeWidth={1.65}/></div>
          {t(title)}
        </li>)}
    </ul>
  </main>
}
