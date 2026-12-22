import {createContext,useContext,useEffect,useState} from "react"
import {Lang} from "./language"
import Berg from "./Berg"
import "./icy.css"

const items=[
 {name:["Кепка","Cap","Кепка"],id:"cap",slot:"head",price:30},
 {name:["Очки","Glasses","Көзілдірік"],id:"glasses",slot:"eyes",price:45},
 {name:["Шарф","Scarf","Шарф"],id:"scarf",slot:"neck",price:35},
 {name:["Шапка","Beanie","Бас киім"],id:"hat",slot:"head",price:55}
]
type Item=typeof items[number]
type Save={balance:number;claimed:string[];owned:string[];worn:string[]}
function useWallet(){
 const [data,set]=useState<Save>(()=>{
  try{const raw=localStorage.getItem("icy-wardrobe");if(raw)return JSON.parse(raw)}catch{}
  return {balance:40,claimed:[],owned:[],worn:[]}
 })
 useEffect(()=>{try{localStorage.setItem("icy-wardrobe",JSON.stringify(data))}catch{}},[data])
 function claim(id:string,amount:number){
  set(s=>s.claimed.includes(id)?s:{...s,balance:s.balance+amount,claimed:[...s.claimed,id]})
 }
 function equip(item:Item){
  set(s=>{
   const owned=s.owned.includes(item.id)
   if(!owned&&s.balance<item.price)return s
   const others=withoutSlot(s.worn,item)
   return {...s,balance:s.balance-(owned?0:item.price),owned:owned?s.owned:[...s.owned,item.id],
    worn:s.worn.includes(item.id)?others:[...others,item.id]}
  })
 }
 return {...data,claim,equip}
}
function withoutSlot(ids:string[],item:Item){
 return ids.filter(id=>items.find(i=>i.id===id)?.slot!==item.slot)
}
const Wallet=createContext<ReturnType<typeof useWallet>|null>(null)
export function IcyProvider({children}:{children:React.ReactNode}){
 return <Wallet.Provider value={useWallet()}>{children}</Wallet.Provider>
}
export const useIcy=()=>useContext(Wallet)!
const outfitImage=(id:string)=>import.meta.env.BASE_URL+"icy-outfits/"+id+".png"
export function Outfit({ids}:{ids:string[]}){
 const head=ids.includes("hat")?"hat":ids.includes("cap")?"cap":null
 const scarf=ids.includes("scarf")
 const glasses=ids.includes("glasses")
 const base=head??(scarf?"scarf":glasses?"glasses":null)
 if(!base)return <Berg/>
 return <span className="icy-photo" aria-hidden="true">
  <img src={outfitImage(base)} className={"icy-photo-base photo-"+base} alt="" draggable={false}/>
  {scarf&&base!=="scarf"&&<img src={outfitImage("scarf")} className="icy-photo-scarf" alt="" draggable={false}/>}
  {glasses&&base!=="glasses"&&<img src={outfitImage("glasses")} className={"icy-photo-glasses glasses-on-"+base} alt="" draggable={false}/>}
 </span>
}
export default function Icy({xp,close}:{xp:number;close:()=>void}){
 const lang=useContext(Lang)
 const t=(...labels:string[])=>labels[lang]
 const wallet=useIcy()
 const [preview,tryOn]=useState<Item>()
 const outfit=preview?[...withoutSlot(wallet.worn,preview),preview.id]:wallet.worn
 return <main className="desk"><div className="board icy-board">
  <header><button autoFocus className="icy-pill" onClick={close}>{t("← К подготовке","← Back to study","← Дайындыққа")}</button><strong aria-live="polite">❄ {wallet.balance} {t("монет","coins","тиын")}</strong></header>
  <section className="icy-stage"><h1>{t("Айси","Icy","Айси")}</h1><div className="icy-hero"><Outfit ids={outfit}/></div>
   {preview&&<button className="icy-pill" onClick={()=>tryOn(undefined)}>{t("Отменить примерку","Cancel try-on","Киіп көруді тоқтату")}</button>}
  </section>
  <div className="icy-details"><section><header><h2>{t("Прогресс Айси","Icy’s progress","Айсидің үлгерімі")}</h2><b>Level {Math.floor(xp/100)+1}</b></header>
   <div className="energy"><div>Energy Level <strong>{xp%100}%</strong></div><div role="progressbar" aria-label="Energy Level" aria-valuenow={xp%100}><i style={{width:xp%100+"%"}}/></div></div>
   <p>{t("+10 монет за задание · +20 за демоурок","+10 coins per task · +20 per demo lesson","Тапсырмаға +10 тиын · демосабаққа +20")}</p>
  </section><section><h2>{t("Гардероб","Wardrobe","Киімдер")}</h2><div className="icy-shop">{items.map(item=>{
   const owned=wallet.owned.includes(item.id)
   const worn=wallet.worn.includes(item.id)
   return <article key={item.id}><img className="icy-item-thumb" src={outfitImage(item.id)} alt=""/><strong>{item.name[lang]}</strong>
    <button className="icy-pill" aria-pressed={preview===item} onClick={()=>tryOn(preview===item?undefined:item)}>{t("Примерить","Try on","Киіп көру")}</button>
    <button className="icy-pill icy-buy" disabled={!owned&&wallet.balance<item.price} onClick={()=>{wallet.equip(item);tryOn(undefined)}}>{owned?(worn?t("Снять","Remove","Шешу"):t("Надеть","Equip","Кию")):t("Купить","Buy","Сатып алу")+" · "+item.price+" ❄"}</button>
   </article>
  })}</div></section></div>
 </div></main>
}
