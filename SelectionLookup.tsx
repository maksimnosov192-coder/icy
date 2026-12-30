import {useContext,useEffect,useState} from 'react'
import {Lang} from './language'
import {savedWords,wordTranslation} from './WordHelp'
import {readDetails,saveEntry} from './vocab-store'

export default function SelectionLookup(){
  const lang=useContext(Lang)
  const [pick,setPick]=useState<{word:string;rect:DOMRect}|null>(null)
  const [translation,setTranslation]=useState('')
  const [failed,setFailed]=useState(false)
  const [saved,setSaved]=useState(false)
  useEffect(()=>{
    function select(event:MouseEvent){
      if(!(event.target instanceof Element)||event.target.closest('.selection-lookup,input,textarea,[contenteditable=true]'))return
      const selection=window.getSelection()
      const word=selection?.toString().trim().toLowerCase().replaceAll('’',"'")
      if(!selection?.rangeCount||!word||!/^[a-z]+(?:['-][a-z]+)*$/.test(word)){setPick(null);return}
      event.preventDefault()
      event.stopPropagation()
      setTranslation('')
      setFailed(false)
      setSaved(Boolean(readDetails()[word]?.translation && savedWords().includes(word)))
      setPick({word,rect:selection.getRangeAt(0).getBoundingClientRect()})
    }
    const close=()=>setPick(null)
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')close()}
    document.addEventListener('click',select,true)
    document.addEventListener('keydown',escape)
    window.addEventListener('scroll',close,true)
    window.addEventListener('resize',close)
    return ()=>{
      document.removeEventListener('click',select,true)
      document.removeEventListener('keydown',escape)
      window.removeEventListener('scroll',close,true)
      window.removeEventListener('resize',close)
    }
  },[])
  useEffect(()=>{
    if(!pick)return
    const local=wordTranslation(pick.word,lang===2?2:0)
    if(local){setTranslation(local);return}
    const controller=new AbortController()
    const pair=lang===2?'en|kk':'en|ru'
    fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:pick.word,langpair:pair}),{signal:controller.signal})
      .then(response=>response.json()).then(data=>{
        if(data.responseStatus!==200||!data.responseData?.translatedText)throw Error()
        if(!controller.signal.aborted)setTranslation(data.responseData.translatedText)
      }).catch(()=>{if(!controller.signal.aborted)setFailed(true)})
    return ()=>controller.abort()
  },[pick,lang])
  if(!pick)return null
  const label=(ru:string,en:string,kk:string)=>[ru,en,kk][lang]
  const above=pick.rect.top>152
  return <aside className="selection-lookup" style={{left:Math.max(8,Math.min(innerWidth-248,pick.rect.left+pick.rect.width/2-120)),top:above?pick.rect.top-8:pick.rect.bottom+8,transform:above?'translateY(-100%)':undefined}}>
    <strong>{pick.word}</strong>
    <p role="status">{translation||(failed?label('Перевод недоступен','Translation unavailable','Аударма қолжетімсіз'):'…')}</p>
    <button disabled={saved||!translation} onClick={()=>{
      const previous=readDetails()[pick.word]
      if(saveEntry({example:previous?.example||'',phrase:previous?.phrase||'',word:pick.word,translation}))setSaved(true)
    }}>{saved?label('В словаре','Saved','Сөздікте'):label('Добавить в словарь','Add to vocabulary','Сөздікке қосу')}</button>
  </aside>
}
