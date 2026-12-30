import WordHelp from './TestWords'
import './reading-document.css'

type Passage={intro:string;title:string;paragraphs:string[]}
function Text({text}:{text:string}){
 return <>{text.split(/(\*+)/).map((chunk,i)=>/^\*+$/.test(chunk)?<sup key={i}>{chunk}</sup>:<WordHelp key={i} text={chunk}/>)}</>
}
export default function ReadingPassage({passage,practice=false}:{passage:Passage;practice?:boolean}){
 return <article className="reading-document" lang="en">
  {!practice&&<p className="exam-passage-instruction"><em><WordHelp text={passage.intro}/></em></p>}
  <h2><WordHelp text={passage.title}/></h2>
  {passage.paragraphs.map((text,i)=>{
   const note=/^\*+ /.test(text),section=text.match(/^([A-G]) (.+)$/)
   return <p key={i} className={note?'exam-footnote':section?'exam-lettered-paragraph':undefined}>{section?<><strong className="exam-section-letter">{section[1]}</strong> <Text text={section[2]}/></>:<Text text={text}/>}</p>
  })}
 </article>
}
