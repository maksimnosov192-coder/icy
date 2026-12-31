// Split the existing source data at build time; keep original test content and keys unchanged.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {reading19Test4Data,reading19Test4Rich} from '../reading19Test4.ts'
const root=new URL('../',import.meta.url)
const load=name=>JSON.parse(readFileSync(new URL(name+'.json',root),'utf8'))
const generated=new URL('.icy-generated/exams/',root), assets=new URL('public/exam-assets/',root)
mkdirSync(generated,{recursive:true});mkdirSync(assets,{recursive:true})
const save=(name,data)=>writeFileSync(new URL(name+'.json',generated),JSON.stringify(data))
function asset(name,value) {
  if(!value?.startsWith('data:image/'))return value
  const match=value.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.*)$/s)
  if(!match)throw new Error('Unsupported image for '+name)
  const ext=match[1]==='jpeg'?'jpg':match[1], file=name+'.'+ext
  writeFileSync(new URL(file,assets),Buffer.from(match[2],'base64'))
  return './exam-assets/'+file
}
asset('graduate',load('graduate-mascot').image)
const reading=load('reading-data-new'), rich=load('reading-rich-data'), pairs=load('reading-answer-pairs'), emphasis=load('reading-emphasis'), explanations=load('reading-explanations'), review=load('exam-review-data'), format=load('reading-21-1-format')
const baseReading={2:load('reading-data-2'),3:load('reading-data-3'),4:load('reading-data')}
const imported={...load('listening-imported'),...load('listening-added-18-19')}, listeningRich=load('listening-rich-data'), evidence=load('listening-evidence')
const baseListening={3:load('listening-data-3'),4:load('listening-data-4')}
for(let year=16;year<=21;year++)for(let test=1;test<=4;test++){
 const id=year+'-'+test,special=id==='19-4'
 const data=special?reading19Test4Data:reading[id]??baseReading[test===2?2:test===3?3:4]
 save('reading-'+id,{data,richParts:special?reading19Test4Rich:rich[id],source:review['reading-'+id],readingReview:explanations['reading-'+id],emphasis:emphasis[id],pairs:pairs[id],format:id==='21-1'?format:undefined})
 if(year>=18){
  const importedTest=imported[id]
  save('listening-'+id,{data:importedTest?.data??baseListening[test===3?3:4],richParts:importedTest?.rich??listeningRich[id],source:importedTest?.review??review['listening-'+id],evidenceMarks:evidence[id],importedListening:importedTest?{audio:importedTest.audio,pairs:importedTest.pairs,transcriptPartial:importedTest.transcriptPartial}:undefined})
 }
}
for(const skill of ['writing','speaking']){
 const current=load(skill+'-data-new'), base={3:load(skill+'-data-3'),4:load(skill+'-data-4')}
 for(let year=20;year<=21;year++)for(let test=1;test<=4;test++){
  const id=year+'-'+test,data=current[id]??base[test===3?3:4]
  save(skill+'-'+id,skill==='writing'?{...data,image:asset('writing-'+id,data.image)}:data)
 }
}
console.log('Prepared 56 independent exam assets.')
