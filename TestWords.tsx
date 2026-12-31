import {useText,Lang} from './language'
import {useContext} from 'react'
import {useState,useRef,useLayoutEffect} from "react"
import {savedWords,savedWordsKey,wordTranslation} from "./WordHelp"
import {saveTestContext} from "./vocab-store"
export default function TestWords({text,emphasis=[],language="ru"}:{text:string;emphasis?:string[];language?:"ru"|"en"}){
 const t=useText(),lang=useContext(Lang)
 const [word,setWord]=useState("")
 const [cursor,setCursor]=useState(1)
 const refs=useRef<Record<number,HTMLSpanElement|null>>({})
 const [saved,setSaved]=useState(false)
 const [point,setPoint]=useState({left:8,top:8})
 const panel=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{if(word&&panel.current&&!panel.current.matches(":popover-open"))panel.current.showPopover()},[word,point])
 const marks = emphasis.flatMap(phrase => {
  const pattern = phrase.split(/\s+/).map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')
  return Array.from(text.matchAll(new RegExp(pattern, 'gi')), match => [match.index, match.index + match[0].length])
 })
 let offset = 0
 return <>{text.split(/(\p{L}[\p{L}\p{M}]*(?:['’]\p{L}[\p{L}\p{M}]*)*)/u).map((s,i)=>{
  const marked = marks.some(([start,end]) => offset >= start && offset + s.length <= end)
  offset += s.length
  const label = marked ? <em>{s}</em> : s
  return i%2?<span key={i} className="test-word" role="button" ref={el=>{refs.current[i]=el}} tabIndex={i===cursor?0:-1} onFocus={()=>setCursor(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.currentTarget.click()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const next=refs.current[i+(e.key==='ArrowRight'?2:-2)];if(next){e.preventDefault();next.focus()}}}} onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setPoint({left:Math.max(8,Math.min(r.left,window.innerWidth-290)),top:Math.max(8,r.top-145)});setSaved(savedWords().includes(s.normalize("NFC").toLowerCase().replaceAll("’","'")));setWord(s)}}>{label}</span>:marked?<em key={i}>{s}</em>:s})}<div ref={panel} popover="auto" className="lookup-popup test-word-popup" style={{left:point.left,top:point.top}}><header><strong>{word}</strong><button onClick={()=>panel.current?.hidePopover()} aria-label={language==="en"?"Close":t("Закрыть")}>×</button></header><p>{(language==="en"?undefined:wordTranslation(word.normalize("NFC").toLowerCase().replaceAll("’","'"),lang===2?2:0))??(language==="en"?"Add a translation in Vocabulary":t("Добавь перевод в словаре"))}</p><button disabled={saved} onClick={()=>{localStorage.setItem(savedWordsKey(),JSON.stringify([...new Set([...savedWords(),word.normalize("NFC").toLowerCase().replaceAll("’","'")])]));saveTestContext(word,text);setSaved(true)}}>{language==='en'?(saved?'Saved':'Save to Vocabulary'):(saved?t("В словаре"):t("Добавить в словарь"))}</button></div></>
}
