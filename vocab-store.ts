import {savedWords,savedWordsKey,wordTranslation} from './WordHelp'
import {profileStorageKey} from './profile'
export type VocabEntry={word:string;translation:string;example:string;phrase:string}
export type WordProgress={history:boolean[];streak:number;nextReview:number;confidence:number;correct:number;incorrect:number;reviewRounds?:number;lastRoundAt?:number}
const detailsKey=()=>profileStorageKey('icy-vocab-details-v1'),progressKey=()=>profileStorageKey('icy-vocab-progress-v1')
function load<T>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
export function readDetails():Record<string,VocabEntry>{return load(detailsKey(),{})}
const masteryCap=(rounds:number)=>[0,.35,.65,.85,1][Math.min(4,Math.max(0,rounds))]
export function readProgress():Record<string,WordProgress>{
 const all=load<Record<string,WordProgress>>(progressKey(),{})
 for(const p of Object.values(all)){
  // Legacy histories did not track spaced rounds; never interpret one old quiz as mastery.
  p.reviewRounds=p.reviewRounds??(p.correct>0?1:0)
  p.confidence=Math.min(p.confidence,masteryCap(p.reviewRounds))
 }
 return all
}
export function allEntries():VocabEntry[]{const details=readDetails();return [...new Set([...savedWords(),...Object.keys(details)])].map(word=>({word,translation:details[word]?.translation||wordTranslation(word,0)||'',example:details[word]?.example||'',phrase:details[word]?.phrase||''}))}
export const normalizeVocabWord=(word:string)=>word.normalize('NFC').toLowerCase().trim().replaceAll('’',"'")
export function removeEntry(value:string){
 const word=normalizeVocabWord(value),details=readDetails(),progress=readProgress()
 for(const key of Object.keys(details))if(normalizeVocabWord(key)===word)delete details[key]
 for(const key of Object.keys(progress))if(normalizeVocabWord(key)===word)delete progress[key]
 localStorage.setItem(detailsKey(),JSON.stringify(details));localStorage.setItem(progressKey(),JSON.stringify(progress))
 localStorage.setItem(savedWordsKey(),JSON.stringify(savedWords().filter(key=>normalizeVocabWord(key)!==word)))
}
export function saveEntry(entry:VocabEntry,original?:string){
 const word=normalizeVocabWord(entry.word),old=original?normalizeVocabWord(original):undefined
 if(!word||!entry.translation.trim()||(old!==word&&allEntries().some(e=>normalizeVocabWord(e.word)===word)))return false
 const details=readDetails(),progress=readProgress(),words=savedWords()
 if(old&&old!==word){
  const oldDetail=Object.keys(details).find(k=>normalizeVocabWord(k)===old)
  const oldProgress=Object.keys(progress).find(k=>normalizeVocabWord(k)===old)
  if(oldDetail)delete details[oldDetail]
  if(oldProgress){progress[word]=progress[oldProgress];delete progress[oldProgress]}
 }
 details[word]={word,translation:entry.translation.trim(),example:entry.example.trim(),phrase:entry.phrase.trim()}
 localStorage.setItem(detailsKey(),JSON.stringify(details))
 localStorage.setItem(progressKey(),JSON.stringify(progress))
 localStorage.setItem(savedWordsKey(),JSON.stringify([...new Set([...words.filter(k=>old===undefined||normalizeVocabWord(k)!==old),word])]))
 return true
}
export function recordAnswer(word:string,correct:boolean,now=Date.now()){const all=readProgress(),previous=all[word];const history=[...(previous?.history||[]),correct].slice(-50),streak=correct?(previous?.streak||0)+1:0;const weights=[10,8,6,5,4,3,2,2,1,1],recent=history.slice(-10).reverse();let sum=0,total=0;recent.forEach((v,i)=>{sum+=v?weights[i]:0;total+=weights[i]});for(const v of history.slice(0,-10)){sum+=v?1:0;total++}let confidence=total?sum/total:0;if(streak>=3)confidence=Math.min(1,confidence*1.15);let reviewRounds=previous?.reviewRounds??0,lastRoundAt=previous?.lastRoundAt??0;if(correct&&(!lastRoundAt||now-lastRoundAt>=14400000)){reviewRounds++;lastRoundAt=now}confidence=Math.min(confidence,masteryCap(reviewRounds));const interval=confidence<.2?300000:confidence<.4?14400000:confidence<.6?129600000:confidence<.8?432000000:1209600000;all[word]={history,streak,confidence,reviewRounds,lastRoundAt,nextReview:now+(correct?interval:300000),correct:(previous?.correct||0)+(correct?1:0),incorrect:(previous?.incorrect||0)+(correct?0:1)};localStorage.setItem(progressKey(),JSON.stringify(all));return all[word]}
export function chooseWords(words:VocabEntry[],now=Date.now()){const progress=readProgress();return words.filter(w=>w.translation).sort((a,b)=>{const pa=progress[a.word],pb=progress[b.word];const group=(p:WordProgress|undefined)=>!p?1:p.nextReview<=now?0:2;const delta=group(pa)-group(pb);return delta||(pa?.nextReview||0)-(pb?.nextReview||0)||(pa?.confidence||0)-(pb?.confidence||0)}).slice(0,8)}
export function saveTestContext(word:string,text:string){try{const key=normalizeVocabWord(word),details=readDetails();if(details[key]?.example)return;const sentence=text.replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).find(s=>s.toLowerCase().includes(key));if(!sentence||sentence.length<12||sentence.length>240)return;details[key]={word:key,translation:details[key]?.translation||'',phrase:details[key]?.phrase||'',example:sentence.trim()};localStorage.setItem(detailsKey(),JSON.stringify(details))}catch{}}
