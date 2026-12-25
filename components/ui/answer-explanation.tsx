import {useId,useRef,type ReactNode} from 'react'
import {X} from 'lucide-react'

export default function AnswerExplanation({question,answer,children,onOpen}:{question:number;answer:string;children:ReactNode;onOpen?:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null),id=useId()
  return <>
    <button type="button" className="answer-explanation-button" aria-haspopup="dialog" aria-controls={id} onClick={()=>{onOpen?.();dialog.current?.showModal()}}>Разбор ответа</button>
    <dialog ref={dialog} id={id} className="answer-review-dialog" aria-labelledby={id+'-title'}>
      <header><p>Вопрос {question}</p><button type="button" aria-label="Закрыть разбор" onClick={()=>dialog.current?.close()}><X size={20}/></button></header>
      <h2 id={id+'-title'}>Разбор ответа</h2>
      <div className="answer-review-key"><span>Правильный ответ</span><strong lang="en">{answer}</strong></div>
      <div className="answer-review-copy">{children}</div>
    </dialog>
  </>
}
