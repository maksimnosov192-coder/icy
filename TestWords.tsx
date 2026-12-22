import {useState,useRef,useLayoutEffect} from "react"
import {savedWords} from "./WordHelp"
export default function TestWords({text}:{text:string}){
 const [word,setWord]=useState("")
 const [saved,setSaved]=useState(false)
 const [point,setPoint]=useState({left:8,top:8})
 const panel=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{if(word&&panel.current&&!panel.current.matches(":popover-open"))panel.current.showPopover()},[word,point])
 return <>{text.split(/([A-Za-z]+(?:['’][A-Za-z]+)*)/).map((s,i)=>i%2?<span key={i} className="test-word" role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.currentTarget.click()}}} onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setPoint({left:Math.max(8,Math.min(r.left,window.innerWidth-290)),top:Math.max(8,r.top-145)});setSaved(savedWords().includes(s.toLowerCase()));setWord(s)}}>{s}</span>:s)}<div ref={panel} popover="auto" className="lookup-popup test-word-popup" style={{left:point.left,top:point.top}}><header><strong>{word}</strong><button onClick={()=>panel.current?.hidePopover()} aria-label="Закрыть">×</button></header><button disabled={saved} onClick={()=>{localStorage.setItem('icy-saved-words-v1',JSON.stringify([...new Set([...savedWords(),word.toLowerCase()])]));setSaved(true)}}>{saved?'В словаре':'Добавить в словарь'}</button></div></>
}
