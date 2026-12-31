import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const load=name=>JSON.parse(readFileSync(new URL('../'+name,import.meta.url),'utf8'))
const reading=load('reading-data-new.json')
const variants={
 '18-1':{3:'food consumption',7:'flavor'},
 '18-2':{1:'deer antlers',2:'timber posts'},
 '19-2':{4:'labor',6:'railway',22:'visualization'},
 '20-3':{26:'color'}
}
for(const [test,answers] of Object.entries(variants))for(const [q,answer] of Object.entries(answers))assert(reading[test].keys[Number(q)-1].split('|').includes(answer),test+' Q'+q)
assert(!reading['18-2'].keys[6].split('|').includes('burial ground'))
const group=load('reading-rich-data.json')['19-2'][1].groups.find(g=>g.heading==='Questions 19-22')
assert.equal(group.content.length,5)
for(let i=1;i<=4;i++)assert.equal(group.content[i].children.find(n=>n?.tag==='span').children.find(n=>n?.tag==='answer').attrs.q[0],18+i)
const listening={...load('listening-added-18-19.json'),...load('listening-imported.json')}
const marks=load('listening-evidence.json')
let count=0
for(const [test,entries] of Object.entries(marks)){
 for(let q=11;q<=30;q++){
  const evidence=entries[q]
  assert(evidence.length, test+' Q'+q)
  assert(evidence.every(i=>Number.isInteger(i)&&i>=0&&i<listening[test].review.transcript[Math.floor((q-1)/10)].length))
  count++
 }
}
assert.equal(count,280)
console.log('ICY audit data regressions passed: 8 exact aliases, 4 distinct question rows, 280 listening evidence mappings.')
