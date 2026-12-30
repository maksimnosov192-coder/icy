import {createElement, type ReactNode} from 'react'
import WordHelp from './TestWords'
import {useText} from './language'
import {questionGroups,type QuestionType} from './lib/questionGroups'
import './rich-reading.css'
export type RichNode=string|RichNode[]|{tag:string;attrs:Record<string,unknown>;children:RichNode[]}|null
export type RichPart={passage:RichNode;groups:{from:number;to:number;heading:string;content:RichNode[]}[]}
export type PickedAnswer={group:string;value:string}|null
type Props={picked:PickedAnswer;onPick:(picked:PickedAnswer)=>void;part:RichPart;answers:string[];onAnswer:(n:number,value:string)=>void;onFocus:(n:number)=>void;passage?:boolean;type?:QuestionType;raw:string;start:number;end:number}
export default function RichReading({picked,onPick,part,answers,onAnswer,onFocus,passage=false,type,raw,start,end}:Props){
 const t=useText()
 function plain(node:RichNode):string {return node===null?'':typeof node==='string'?node:Array.isArray(node)?node.map(plain).join(''):plain(node.children)}
 function render(node:RichNode,key:string,lookup=true):ReactNode{
  if(node===null)return null
  if(typeof node==='string')return lookup&&node.trim()?<WordHelp key={key} text={node}/>:node
  if(Array.isArray(node))return node.map((n,i)=>render(n,key+'-'+i,lookup))
  const {tag,attrs:a,children}=node
  if(passage&&type&&tag==="p"&&/^You should spend (?:about )?\d+ minutes? on Questions/i.test(plain(node).trim()))return null
  if(tag==='answer'){
   const nums=a.q as number[],q=nums[0]-1,kind=a.kind as string,value=String(a.value??'')
   if(kind==='select')return <select key={key} onPointerDown={e=>{if(picked&&picked.group===a.group){e.preventDefault();onAnswer(q,picked.value);onFocus(q);onPick(null)}}} onDragOver={e=>{if(e.dataTransfer.types.includes('application/x-icy-answer'))e.preventDefault()}} onDrop={e=>{e.preventDefault();try{const choice=JSON.parse(e.dataTransfer.getData('application/x-icy-answer'));if(choice.group===a.group&&(a.options as {value:string}[]).some(o=>o.value===choice.value)){onAnswer(q,choice.value);onFocus(q);onPick(null)}}catch{}}} aria-label={t('Ответ')+' '+(q+1)} value={answers[q]||''} onFocus={()=>onFocus(q)} onChange={e=>onAnswer(q,e.target.value)}><option value="">{t("Выбрать")}</option>{(a.options as {value:string;label:string}[]).map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>
   if(kind==='radio'||kind==='checkbox')return <input key={key} type={kind} aria-label={t('Ответ')+' '+nums.join(', ')+': '+value} name={'rich-answer-'+nums.join('-')} value={value} checked={nums.some(n=>answers[n-1]===value)} onFocus={()=>onFocus(q)} onClick={()=>{if(kind==='radio')onAnswer(q,value)}} onChange={e=>{
    if(kind==='radio'){onAnswer(q,value);return}
    const selected=nums.map(n=>answers[n-1]).filter(Boolean).filter(v=>v!==value)
    if(e.target.checked){if(selected.length>=nums.length)return;selected.push(value)}
    nums.forEach((n,i)=>onAnswer(n-1,selected[i]||''))
   }}/>
   return <input key={key} aria-label={t('Ответ')+' '+(q+1)} value={answers[q]||''} autoComplete="off" onFocus={()=>onFocus(q)} onChange={e=>onAnswer(q,e.target.value)}/>
  }
  if(tag==='img') return <img key={key} src={String(a.src)} alt={String(a.alt)} style={{maxWidth:'100%',height:'auto'}}/>
  const props:Record<string,unknown>={key}
  if(a.class)props.className=a.class
  if(a.colspan)props.colSpan=Number(a.colspan)
  if(a.rowspan)props.rowSpan=Number(a.rowspan)
  if(a.number)props.id='question-'+a.number
  // Original option letters were separate labels. The entire option row is now the hit target.
  const element=tag==='label'?'span':tag
  const optionRow=String(a.class||'').split(' ').includes('ielts-reading-option')
  const content=children.map((c,i)=>render(c,key+'-'+i,lookup&&!optionRow))
  if(String(a.class||'').split(' ').includes('dnd-card'))return <button key={key} type="button" className="dnd-card" draggable aria-pressed={picked?.group===a.group&&picked?.value===a.value} onClick={()=>onPick({group:String(a.group),value:String(a.value)})} onDragStart={e=>{e.dataTransfer.setData('application/x-icy-answer',JSON.stringify({group:a.group,value:a.value}));e.dataTransfer.effectAllowed='copy'}}>{plain(children)}</button>
  if(optionRow)return <label key={key} className="rich-answer-option">{content}</label>
  if(tag==='table')return <div key={key} className="rich-table-scroll"><table {...props}>{content}</table></div>
  return createElement(element,props,...content)
 }
 const groups=questionGroups(raw,start,end)
 return <div className={'rich-reading '+(passage?'rich-passage':'rich-questions')} lang="en">{passage?render(part.passage,'passage'):part.groups.filter(group=>!type||groups.find(g=>g.from===group.from)?.type===type).map((group,i)=><section className="question-group" key={group.from}><h2>{group.heading}</h2>{group.content.map((n,j)=>render(n,i+'-'+j))}</section>)}</div>
}
