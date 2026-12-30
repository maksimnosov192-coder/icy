import {useId,useRef,useState,type ReactNode} from 'react'
import {X} from 'lucide-react'

export default function AnswerExplanation({question,answer,children,onOpen,passage}:{question:number;answer:string;children:ReactNode;onOpen?:()=>void;passage?:ReactNode}){
  const dialog=useRef<HTMLDialogElement>(null),id=useId()
  const [open,setOpen]=useState(false)
  return <>
    <button type="button" className="answer-explanation-button" aria-haspopup="dialog" aria-controls={id} onClick={()=>{onOpen?.();setOpen(true);dialog.current?.showModal()}}>Разбор ответа</button>
    <dialog ref={dialog} id={id} onClose={()=>setOpen(false)} className={"answer-review-dialog"+(passage?" has-review-passage":"")} aria-labelledby={id+'-title'}>
      <header><p>Вопрос {question}</p><button type="button" aria-label="Закрыть разбор" onClick={()=>dialog.current?.close()}><X size={20}/></button></header>
      <div className="review-dialog-columns">{open&&passage}<div>
      <h2 id={id+'-title'}>Разбор ответа</h2>
      <div className="answer-review-key"><span>Правильный ответ</span><strong lang="en">{answer}</strong></div>
      <div className="answer-review-copy">{children}</div>
      </div></div>
    </dialog>
  </>
}
