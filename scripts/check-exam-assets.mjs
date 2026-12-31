import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {reading19Test4Data,reading19Test4Rich} from '../reading19Test4.ts'
const load=name=>JSON.parse(readFileSync(new URL('../'+name+'.json',import.meta.url),'utf8'))
const exam=(skill,y,t)=>load('.icy-generated/exams/'+skill+'-'+y+'-'+t)
const reading=load('reading-data-new'),rich=load('reading-rich-data'),format=load('reading-21-1-format'), pairs=load('reading-answer-pairs'), emphasis=load('reading-emphasis'), review=load('exam-review-data'), explanations=load('reading-explanations')
const listening={...load('listening-imported'),...load('listening-added-18-19')}, listeningRich=load('listening-rich-data'), evidence=load('listening-evidence')
const fallbackReading=[null,null,load('reading-data-2'),load('reading-data-3'),load('reading-data')]
const original=(skill,y,t)=>load(skill+'-data-new')[y+'-'+t]??load(skill+'-data-'+(t===3?3:4))
for(let y=16;y<=21;y++)for(let t=1;t<=4;t++){
 const id=y+'-'+t,r=exam('reading',y,t)
 assert.deepEqual(r.data,id==='19-4'?reading19Test4Data:reading[id]??fallbackReading[t===2?2:t===3?3:4])
 assert.deepEqual(r.richParts,id==='19-4'?reading19Test4Rich:rich[id])
 assert.deepEqual(r.format,id==='21-1'?format:undefined)
 assert.deepEqual(r.pairs,pairs[id]);assert.deepEqual(r.emphasis,emphasis[id])
 assert.deepEqual(r.source,review['reading-'+id]);assert.deepEqual(r.readingReview,explanations['reading-'+id])
 if(y>=18){
  const l=exam('listening',y,t),x=listening[id]
  assert.deepEqual(l.data,x?.data??load('listening-data-'+(t===3?3:4)))
  assert.deepEqual(l.richParts,x?.rich??listeningRich[id]);assert.deepEqual(l.source,x?.review??review['listening-'+id]);assert.deepEqual(l.evidenceMarks,evidence[id])
  assert.deepEqual(l.importedListening?.audio,x?.audio);assert.deepEqual(l.importedListening?.pairs,x?.pairs);assert.deepEqual(l.importedListening?.transcriptPartial,x?.transcriptPartial)
 }
 if(y>=20){
  const w=exam('writing',y,t),o=original('writing',y,t)
  assert.deepEqual(w.tasks,o.tasks);assert.deepEqual(w.tasksRu,o.tasksRu)
  if(o.image.startsWith('data:'))assert.deepEqual(readFileSync(new URL('../public/'+w.image.slice(2),import.meta.url)),Buffer.from(o.image.split(',')[1],'base64'))
  else assert.equal(w.image,o.image)
  assert.deepEqual(exam('speaking',y,t),original('speaking',y,t))
 }
}
assert.equal(readdirSync(new URL('../.icy-generated/exams',import.meta.url)).length,56)
assert.deepEqual(readFileSync(new URL('../public/exam-assets/graduate.png',import.meta.url)),Buffer.from(load('graduate-mascot').image.split(',')[1],'base64'))
console.log('All 56 generated tests match their original source data, including images and answer keys.')
