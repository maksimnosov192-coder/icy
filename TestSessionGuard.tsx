import {useText} from './language'
import {createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode} from 'react'
import './test-session-guard.css'
type Session={finish:()=>void;name:string;language?:"en"}
type Pending={language?:"en";leave?:()=>void;transient?:boolean}
type Guard={register:(session:Session)=>()=>void;exit:(leave:()=>void)=>void;finish:()=>void}
const Context=createContext<Guard|null>(null)
export function TestSessionProvider({children}:{children:ReactNode}){
 const t=useText()
 const current=useRef<Session|null>(null),dialog=useRef<HTMLDialogElement>(null)
 const [pending,setPending]=useState<Pending|null>(null)
 const register=useCallback((session:Session)=>{current.current=session;return()=>{if(current.current===session){current.current=null;setPending(null)}}},[])
 const exit=useCallback((leave:()=>void)=>{if(current.current)setPending({language:current.current.language,leave});else leave()},[])
 const finish=useCallback(()=>{if(current.current)setPending({language:current.current.language,transient:/^(Reading|Listening) Test /.test(current.current.name)})},[])
 useEffect(()=>{
  const warn=(event:BeforeUnloadEvent)=>{if(current.current){event.preventDefault();event.returnValue=''}}
  // Closing or refreshing discards the unfinished attempt, rather than submitting it.
  window.addEventListener('beforeunload',warn)
  return()=>{window.removeEventListener('beforeunload',warn)}
 },[])
 useEffect(()=>{const el=dialog.current;if(pending&&!el?.open)el?.showModal();else if(!pending&&el?.open)el.close()},[pending])
 function confirm(){const session=current.current;const leave=pending?.leave;current.current=null;setPending(null);if(leave)leave();else session?.finish()}
 return <Context.Provider value={{register,exit,finish}}>{children}<dialog lang={pending?.language} ref={dialog} className="test-exit-dialog" aria-labelledby="test-exit-title" aria-describedby="test-exit-description" onCancel={event=>{event.preventDefault();setPending(null)}}><div className="test-exit-symbol" aria-hidden="true">✓</div><h2 id="test-exit-title">{pending?.leave?t("Выйти из теста?"):pending?.language==="en"?"Submit this test?":t("Вы действительно хотите завершить тест?")}</h2><p id="test-exit-description">{pending?.leave?t("Незавершённая попытка не сохранится. Если вернёшься к тесту, придётся начать заново."):pending?.transient?t("Результат появится сразу после завершения. Посмотри ответы перед выходом: попытка не будет сохранена."):pending?.language==="en"?"Your answers will be saved. You can review them before returning to the test list. Submitting ends this attempt.":t("После подтверждения мы сохраним ответы и покажем результат. Сначала посмотри ответы, затем нажми «К тестам», чтобы выйти. Продолжить эту попытку после завершения будет нельзя.")}</p><div className="test-exit-actions"><button autoFocus onClick={()=>setPending(null)}>{pending?.language==="en"?"Keep going":t("Продолжить тест")}</button><button onClick={confirm}>{pending?.leave?t("Выйти из теста"):pending?.language==="en"?"Submit test":t("Да, завершить тест")}</button></div></dialog></Context.Provider>
}
export function useTestNavigation(){const guard=useContext(Context);if(!guard)throw new Error('Test session provider is missing');return guard}
export function useTestSession(active:boolean,name:string,onFinish:()=>void,language?:"en"){
 const guard=useTestNavigation(),latest=useRef(onFinish);latest.current=onFinish
 useEffect(()=>{if(!active)return;return guard.register({name,language,finish:()=>latest.current()})},[active,name,language,guard.register])
 return guard
}
