import {createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode} from 'react'
import './test-session-guard.css'
type Session={finish:()=>void;name:string;language?:"en"}
type Pending={language?:"en"}
type Guard={register:(session:Session)=>()=>void;exit:(leave:()=>void)=>void;finish:()=>void}
const Context=createContext<Guard|null>(null)
export function TestSessionProvider({children}:{children:ReactNode}){
 const current=useRef<Session|null>(null),dialog=useRef<HTMLDialogElement>(null)
 const [pending,setPending]=useState<Pending|null>(null)
 const register=useCallback((session:Session)=>{current.current=session;return()=>{if(current.current===session){current.current=null;setPending(null)}}},[])
 const exit=useCallback((leave:()=>void)=>{if(current.current)setPending({language:current.current.language});else leave()},[])
 const finish=useCallback(()=>{if(current.current)setPending({language:current.current.language})},[])
 useEffect(()=>{
  const warn=(event:BeforeUnloadEvent)=>{if(current.current){event.preventDefault();event.returnValue=''}}
  // pagehide runs only when navigation actually proceeds, not when the warning is cancelled.
  const saveOnLeave=()=>{const session=current.current;if(session){current.current=null;session.finish()}}
  window.addEventListener('beforeunload',warn);window.addEventListener('pagehide',saveOnLeave)
  return()=>{window.removeEventListener('beforeunload',warn);window.removeEventListener('pagehide',saveOnLeave)}
 },[])
 useEffect(()=>{const el=dialog.current;if(pending&&!el?.open)el?.showModal();else if(!pending&&el?.open)el.close()},[pending])
 function confirm(){const session=current.current;current.current=null;session?.finish();setPending(null)}
 return <Context.Provider value={{register,exit,finish}}>{children}<dialog lang={pending?.language} ref={dialog} className="test-exit-dialog" aria-labelledby="test-exit-title" aria-describedby="test-exit-description" onCancel={event=>{event.preventDefault();setPending(null)}}><div className="test-exit-symbol" aria-hidden="true">✓</div><h2 id="test-exit-title">{pending?.language==="en"?"Submit this test?":"Вы действительно хотите завершить тест?"}</h2><p id="test-exit-description">{pending?.language==="en"?"Your answers will be saved. You can review them before returning to the test list. Submitting ends this attempt.":"После подтверждения мы сохраним ответы и покажем результат. Сначала посмотри ответы, затем нажми «К тестам», чтобы выйти. Продолжить эту попытку после завершения будет нельзя."}</p><div className="test-exit-actions"><button autoFocus onClick={()=>setPending(null)}>{pending?.language==="en"?"Keep going":"Продолжить тест"}</button><button onClick={confirm}>{pending?.language==="en"?"Submit test":"Да, завершить тест"}</button></div></dialog></Context.Provider>
}
export function useTestNavigation(){const guard=useContext(Context);if(!guard)throw new Error('Test session provider is missing');return guard}
export function useTestSession(active:boolean,name:string,onFinish:()=>void,language?:"en"){
 const guard=useTestNavigation(),latest=useRef(onFinish);latest.current=onFinish
 useEffect(()=>{if(!active)return;return guard.register({name,language,finish:()=>latest.current()})},[active,name,language,guard.register])
 return guard
}
