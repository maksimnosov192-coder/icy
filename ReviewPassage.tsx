import {Fragment,type ReactNode} from 'react'
import {useText} from './language'
import type {RichNode} from './RichReading'

function extract(node:RichNode):string {
 if (node===null) return ''
 if (typeof node==='string') return node
 if (Array.isArray(node)) return node.map(extract).join('')
 const text=node.children.map(extract).join('')
 return ['p','h2','h3','h4','li','div'].includes(node.tag)?text+'\n\n':text
}

type Evidence={number:number;answer:string;explanation:string;citation?:string;paragraphLetter?:string}
function locate(paragraphs:string[],{answer,explanation,citation,paragraphLetter}:Evidence){
 const alternatives=answer.split('|').filter(a=>!/^([a-z]|[ivxl]+|true|false|yes|no|not given)$/i.test(a))
 const quote=explanation.match(/^«(.+?)»/)?.[1]
 const clues=[...(citation?[citation]:[]),...(quote?[quote]:[]),...(explanation.match(/[A-Za-z]+(?:[ ’'-]+[A-Za-z]+)+/g)??[]).map(s=>s.trim()).filter(s=>s.length>7)]
 const normalize=(s:string)=>s.toLowerCase().replace(/[‘’]/g,"'").replace(/[–—]/g,'-')
 let hit:{p:number;at:number;length:number}|undefined
 // An explicit section match is evidence for matching-information questions, not for arbitrary multiple choice letters.
 if(paragraphLetter&&/^[A-Z]$/.test(paragraphLetter)){
  const p=paragraphs.findIndex(text=>text.startsWith(paragraphLetter+' '))
  if(p>=0)return {p,at:0,length:paragraphs[p].length}
 }
 if(answer!=='NOT GIVEN'){
  // Prefer an answer inside its cited sentence when the same word occurs repeatedly.
  const contextual=clues.filter(clue=>alternatives.some(a=>normalize(clue).includes(normalize(a))))
  for(const candidate of [...contextual,...alternatives,...clues]){
   const needle=normalize(candidate)
   const word=/^[\w -]+$/.test(needle)
   for(let p=0;p<paragraphs.length;p++){
    const hay=normalize(paragraphs[p])
    const at=hay.indexOf(needle)
    if(at<0 || (word && (/[a-z]/i.test(hay[at-1]??'') || /[a-z]/i.test(hay[at+needle.length]??''))))continue
    const literal=alternatives.find(a=>normalize(candidate).split(/[^a-z0-9'-]+/).includes(normalize(a)))
    hit=literal?{p,at:at+needle.indexOf(normalize(literal)),length:literal.length}:{p,at,length:candidate.length}
    break
   }
   if(hit)break
  }
 }
 return hit
}

type Props={rich?:RichNode;text:string;part:number;questions:Evidence[];onQuestion:(n:number)=>void}
export default function ReviewPassage({rich,text,part,questions,onQuestion}:Props){
 const t=useText()
 const paragraphs=(rich?extract(rich):text).trim().split(/\n\s*\n/).map(p=>p.replace(/\s+/g,' ').trim()).filter(Boolean)
 const locations=questions.map(question=>({number:question.number,hit:locate(paragraphs,question)}))
 function label(n:number){
  return <button type="button" className="review-question-tag" key={n} aria-label={t('Ответ на вопрос')+' '+n} onClick={()=>onQuestion(n)}>№ {n}</button>
 }
 function annotate(text:string,paragraph:number){
  const marks=locations.flatMap(({number,hit})=>hit?.p===paragraph?[{number,start:hit.at,end:hit.at+hit.length}]:[])
  const edges=[...new Set([0,text.length,...marks.flatMap(m=>[m.start,m.end])])].sort((a,b)=>a-b)
  return edges.slice(1).map((end,i)=>{
   const start=edges[i],value=text.slice(start,end)
   const covering=marks.filter(m=>m.start<=start&&m.end>=end)
   if(!covering.length)return value
   let fragment:ReactNode=<u className="review-evidence-text">{value}</u>
   if(covering.length===1){
    const number=covering[0].number
    fragment=<button type="button" className="review-evidence-text" aria-label={t('Ответ на вопрос')+' '+number+': '+value} onClick={()=>onQuestion(number)}>{value}</button>
   }
   return <Fragment key={start}>{fragment}{covering.filter(m=>m.end===end).map(m=>label(m.number))}</Fragment>
  })
 }
 const unmarked=locations.filter(item=>!item.hit)
 return <section className="listening-transcript reading-review-passage" tabIndex={0} aria-label={t('Текст части')+' '+part}>
  {paragraphs.map((p,i)=><p key={i} lang="en">{annotate(p,i)}</p>)}
  {unmarked.length>0&&<footer><h4>{t("Вопросы без выделенной цитаты")}</h4>{unmarked.map(q=>label(q.number))}</footer>}
 </section>
}
