import {use} from 'react'
import type {RichPart} from '../RichReading'
export type ReviewSource={explanations:Record<string,string>;transcript?:string[][];marks?:Record<string,number[]>}
export type ReadingAsset={
 data:{parts:{passage:string;questions:string}[];keys:string[]}
 richParts?:RichPart[]
 source?:ReviewSource
 readingReview?:{explanations:Record<string,string>;sources:{title:string;url:string}[]}
 evidenceMarks?:Record<string,number[]>
 emphasis?:string[]
 pairs?:number[]
 importedListening?:{audio:string[];pairs?:number[];transcriptPartial:boolean}
 format?:{passages:{intro:string;title:string;paragraphs:string[]}[];questions:string[];headings:string[]}
}
export type WritingAsset={tasks:string[];tasksRu:string[];image:string}
type Skill='reading'|'listening'|'writing'|'speaking'
const exams=import.meta.glob('../.icy-generated/exams/*.json',{import:'default'})
const cache=new Map<string,Promise<unknown>>()
export function preloadExam(skill:string,year:number,test:number):Promise<unknown>{
 const key='../.icy-generated/exams/'+skill.toLowerCase()+'-'+year+'-'+test+'.json'
 let pending=cache.get(key)
 if(!pending){
   const load=exams[key]
   if(!load)return Promise.reject(new Error('Exam not found: '+skill+' '+year+'-'+test))
   pending=load()
   cache.set(key,pending)
   pending.catch(()=>{if(cache.get(key)===pending)cache.delete(key)})
 }
 return pending
}
export function useExam<T>(skill:Skill,year:number,test:number):T{return use(preloadExam(skill,year,test)) as T}
export const mascotImage='./exam-assets/graduate.png'
