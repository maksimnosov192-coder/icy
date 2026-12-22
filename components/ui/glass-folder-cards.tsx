import WordHelp from "../../WordHelp"
import {useIcy} from "../../Icy"
import {useText} from "../../language"
"use client"
import { useRef, useState } from "react"
import { Plus, Ellipsis, X, FileText } from "lucide-react"
import "./folders.css"

type Art = "aurora" | "ember" | "none" | "verdant" | "dusk"
type Entry = { name:string; meta?:string; art?:Art }
type Props = {
  rewardLessons?:boolean; label:string; meta?:string; tone?:"light"|"dark"; art:Art; seed?:number
  action?:"more"|"none"|"add"; labelPlacement?:"top-left"|"top-right"|"bottom-left"
  appearDelay?:number; files?:Entry[]; menu?:{label:string;danger?:boolean}[]
}

export default function GlassFolder({rewardLessons=false,label,meta,tone="light",art,seed=0,action="add",labelPlacement="bottom-left",appearDelay=0,files=[{name:"Aurora",meta:"Print",art}],menu=[]}:Props){
  const t=useText()
  const wallet=useIcy()
  const [entries,setEntries]=useState(files)
  const [name,setName]=useState(label)
  const [mode,setMode]=useState("files")
  const [hidden,setHidden]=useState(false)
  const panel=useRef<HTMLDialogElement>(null)
  const picker=useRef<HTMLInputElement>(null)
  function show(next:string){
    setMode(next)
    panel.current?.showModal()
  }
  if(hidden)return <button className="self-center rounded-full bg-white p-4 shadow" onClick={()=>setHidden(false)}>Undo · {name}</button>
  return <div className={'gf '+tone} style={{animationDelay:appearDelay+'ms'}}>
    <button className="cover" aria-label={t("Открыть")+" "+name} onClick={()=>show("files")}>
      <span className="back"/>
      <span className="paper"/>
      <span className={'print '+art} style={{rotate:(seed%7-4)+'deg'}}/>
      <span className="glass">
        <span className={'caption '+labelPlacement}>{name}<small>{(meta && t(meta)) || entries.length+' '+(entries.length===1?'item':'items')}</small></span>
      </span>
    </button>
    {action!=="none" && <button className="key" aria-label={action==="add"?"Add files":"More options"} onClick={()=>action==="add"?picker.current?.click():show("menu")}>
      {action==="add"?<Plus/>:<Ellipsis/>}
    </button>}
    <input hidden multiple type="file" ref={picker} onChange={e=>{
      const added=Array.from(e.target.files??[],f=>({name:f.name,meta:Math.ceil(f.size/1024)+" KB"}))
      e.target.value=""
      if(added.length){setEntries(old=>[...old,...added]);show("files")}
    }}/>
    <dialog ref={panel} aria-label={name} className="m-auto max-h-[80svh] w-[min(90vw,400px)] rounded-3xl bg-white p-6 shadow-xl backdrop:bg-black/25 backdrop:backdrop-blur-sm">
      <header className="mb-4 flex items-center justify-between gap-3 text-xl font-semibold"><span className="truncate">{name}</span>
        <button aria-label={t("Закрыть")} onClick={()=>panel.current?.close()}><X/></button>
      </header>
      {mode==="files" ? entries.map((f,i)=><div key={i} className="flex items-center gap-3 border-t border-black/10 py-3">
        <span className={'grid size-10 shrink-0 place-items-center rounded-lg bg-gray-100 '+f.art}>{!f.art&&<FileText/>}</span>
        <span className="break-all"><WordHelp text={t(f.name)}/><small>{f.meta}</small>{rewardLessons&&wallet&&<button className="icy-pill lesson-reward" disabled={wallet.claimed.includes("lesson:"+label+":"+f.name)} onClick={()=>wallet.claim("lesson:"+label+":"+f.name,20)}>{wallet.claimed.includes("lesson:"+label+":"+f.name)?t("Награда получена"):t("Отметить демоурок")+" · +20 ❄"}</button>}</span>
      </div>) : mode==="menu" ? menu.map(m=><button key={m.label} className={'block w-full rounded-lg p-3 text-left hover:bg-gray-100 '+(m.danger?'text-red-600':'')} onClick={()=>{
        if(m.danger){panel.current?.close();setHidden(true)}
        else setMode(m.label)
      }}>{m.label}</button>) : mode==="Rename" ?
      <form onSubmit={e=>{
        e.preventDefault()
        const value=String(new FormData(e.currentTarget).get("title")).trim()
        if(value){setName(value);panel.current?.close()}
      }}>
        <input aria-label="Folder name" className="w-full rounded-lg border p-2" name="title" defaultValue={name} required maxLength={32}/>
        <button className="mt-4 rounded-lg bg-black px-4 py-2 text-white">Save</button>
      </form> : <><p className="mb-2 text-sm">Copy this list to share</p><textarea readOnly onFocus={e=>e.target.select()} className="h-40 w-full rounded-lg border p-3" value={[name,...entries.map(f=>f.name)].join("\n")}/></>}
    </dialog>
  </div>
}
