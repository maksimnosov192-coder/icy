import {Fragment} from 'react'
import WordHelp from './TestWords'
export default function InlineQuestions({text,start,end,answers,onAnswer,onFocus}:{text:string;start:number;end:number;answers:string[];onAnswer:(n:number,value:string)=>void;onFocus:(n:number)=>void}){
 const seen=new Set<number>()
 const groups=text.trim().split(/(?=Questions \d+[-–]\d+)/)
 return <div className="inline-questions">{groups.map((raw,g)=>{
  const heading=raw.match(/^Questions (\d+)[-–](\d+)/)
  const body=raw.replace(/^Questions \d+[-–]\d+\s*/, '')
   .replace(/\b[A-C]\s*\n?\s*(TRUE|FALSE|NOT GIVEN|YES|NO)(?=\s|$)/g,'')
  const choices=/\bTRUE\b/.test(raw)?['TRUE','FALSE','NOT GIVEN']:/\bYES\b/.test(raw)?['YES','NO','NOT GIVEN']:null
  const tokens=body.split(/(?<!\d)(\d{1,2})(?!\d)/g)
  return <section className="question-group" key={g}>{heading&&<h2><WordHelp text={heading[0]}/></h2>}<div className="question-copy">{tokens.map((token,i)=>{
   const n=Number(token)-1
   if(i%2===0||n<start||n>=end||seen.has(n))return <WordHelp key={i} text={token}/>
   seen.add(n)
   return <Fragment key={i}><label className="inline-answer" id={'question-'+(n+1)}><b>{n+1}</b>{choices?<select aria-label={'Ответ '+(n+1)} value={answers[n]||''} onFocus={()=>onFocus(n)} onChange={e=>onAnswer(n,e.target.value)}><option value="">Выбрать</option>{choices.map(c=><option key={c}>{c}</option>)}</select>:<input aria-label={'Ответ '+(n+1)} value={answers[n]||''} autoComplete="off" onFocus={()=>onFocus(n)} onChange={e=>onAnswer(n,e.target.value)}/>}</label></Fragment>
  })}</div></section>
 })}</div>
}
