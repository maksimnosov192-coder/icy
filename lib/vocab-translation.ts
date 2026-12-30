import {wordTranslation} from '../WordHelp'

type Pair='en-ru'|'en-kk'|'kk-en'
type Dictionary=Record<string,string>
const loaded=new Map<Pair,Promise<Dictionary>>()
const remoteCache=new Map<string,string>()
const normalized=(value:string)=>value.normalize('NFC').trim().toLowerCase().replaceAll('’',"'").replace(/\s+/g,' ')
function dictionary(pair:Pair){
 let pending=loaded.get(pair)
 if(!pending){
  pending=(async()=>{
   const response=await fetch(new URL(`./dictionaries/${pair}.json.gz`,document.baseURI))
   if(!response.ok)throw Error('Dictionary unavailable')
   const bytes=new Uint8Array(await response.arrayBuffer())
   if(bytes[0]===31&&bytes[1]===139){
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    return await new Response(stream).json() as Dictionary
   }
   return JSON.parse(new TextDecoder().decode(bytes)) as Dictionary
  })()
  loaded.set(pair,pending);pending.catch(()=>{if(loaded.get(pair)===pending)loaded.delete(pair)})
 }
 return pending
}
async function local(pair:Pair,word:string){
 try{return (await dictionary(pair))[word]||''}catch{return ''}
}
export function lookupTarget(word:string,language:number){
 const cyrillic=/[а-яёәіңғүұқөһ]/i.test(word)
 return language===2?(cyrillic?'en':'kk'):'ru'
}
export async function lookupVocabulary(value:string,language:number,signal:AbortSignal){
 const word=normalized(value),source=/[а-яёәіңғүұқөһ]/i.test(word)?'kk':'en',target=lookupTarget(word,language)
 if(!word||source===target)return null
 let result=''
 if(source==='en'){
  result=wordTranslation(word,target==='kk'?2:0)||await local(target==='kk'?'en-kk':'en-ru',word)
 }else if(target==='en')result=await local('kk-en',word)
 else{
  const english=await local('kk-en',word)
  for(const term of english.split('; ').filter(Boolean)){
   result=wordTranslation(term,0)||await local('en-ru',term)
   if(result)break
  }
 }
 if(signal.aborted)return null
 if(result)return {text:result,local:true}
 if(new TextEncoder().encode(word).length>500)return null
 const key=source+'|'+target+'|'+word,cached=remoteCache.get(key)
 if(cached)return {text:cached,local:false}
 // Existing free provider is used only when the on-device dictionary has no entry.
 const timeout=new AbortController(),cancel=()=>timeout.abort()
 signal.addEventListener('abort',cancel,{once:true})
 const timer=setTimeout(cancel,6500)
 try{
  const params=new URLSearchParams({q:word,langpair:source+'|'+target})
  const response=await fetch('https://api.mymemory.translated.net/get?'+params,{signal:timeout.signal})
  if(!response.ok)throw Error('Translation unavailable')
  const data=await response.json(),text=String(data.responseData?.translatedText||'').trim()
  if(Number(data.responseStatus)!==200||!text||text===word||/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(text))return null
  remoteCache.set(key,text)
  return {text,local:false}
 }catch{return null}finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
}
