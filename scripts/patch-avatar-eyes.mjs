// ICY adjustment of the MIT-licensed open-bot-avatar 0.5.2 renderer.
// Preserve upstream code and patch its compiled files deterministically after install.
// Correct the overlap of two eye signed-distance fields and keep the eye arcs separate.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
const root=fileURLToPath(new URL('../node_modules/open-bot-avatar/',import.meta.url))
const pkg=JSON.parse(readFileSync(resolve(root,'package.json'),'utf8'))
if(pkg.version!=='0.5.2') throw new Error('Review ICY eye patch for open-bot-avatar '+pkg.version)
function rewrite(file, transform) {
  const name=resolve(root,file)
  const before=readFileSync(name,'utf8')
  const after=transform(before)
  if(after!==before) writeFileSync(name,after)
}
function once(text,oldValue,newValue,doneMarker=newValue) {
  if(text.includes(doneMarker)) return text
  if(!text.includes(oldValue)) throw new Error('ICY eye patch: upstream hunk not found')
  return text.replace(oldValue,newValue)
}
rewrite('dist/validate.js',s=>once(s,
  'halfWidth: 0.72, base: 0.1, peak: 0.42, stroke: 0.6',
  'halfWidth: 0.64, base: 0.1, peak: 0.36, stroke: 0.5'))
rewrite('dist/volume.js',s=>{
  if(s.includes('const faceLimit = ')) return s
  const start=s.indexOf('export function boostedEyeScale(body, eyes) {')
  const end=s.indexOf('\n}',start)+2
  if(start<0||end<=start) throw new Error('ICY eye patch: scale function not found')
  return s.slice(0,start)+`export function boostedEyeScale(body, eyes) {
    const faceLimit = (eyes.spacing - 1.8) / (EYE_W * 1.9);
    for (const k of [EYE_BOOST, 1.38, 1.3, 1.22, 1.15, 1.08]) {
        const scale = Math.min(eyes.scale * k, faceLimit);
        if (!drawnEyesFit(body.polys, { ...eyes, scale }, 0, 0, EYE_BOOST_PAD))
            return scale;
    }
    return Math.min(eyes.scale, faceLimit);
}`+s.slice(end)
})
for(const material of ['glass','fluffy']) rewrite('dist/dom/'+material+'/shaders.js',s=>{
 const start=s.indexOf('float socketDistance(')
 const end=s.indexOf('\n}',start)+2
 if(start<0||end<=start) throw new Error('ICY eye patch: shader function not found')
 let part=s.slice(start,end)
 if(part.includes('float best = FAR;')) return s
 part=once(part,'  for (int i = 0; i < 2; i++) {','  float best = FAR;\n  for (int i = 0; i < 2; i++) {')
 if(material==='glass'){
  part=once(part,'if (d >= 3.6) continue;','if (d >= best) continue;')
  part=once(part,'      return d;','      best = d;')
 }else{
  part=once(part,`      if (d >= 3.77) continue;
      uv = sampleUV;
      local.xy = 2. * delta / max(eyeSize[i], vec2(.01));
      // As lids close, the pressed lip narrows with the expression.
      local.z = smoothstep(.35, 1.5, eyeSize[i].y / max(.01, eyeSize[i].x));
      return d * mix(1.5, 1., local.z);`,`      float openness = smoothstep(.35, 1.5, eyeSize[i].y / max(.01, eyeSize[i].x));
      float candidate = d * mix(1.5, 1., openness);
      if (candidate >= best) continue;
      uv = sampleUV;
      local.xy = 2. * delta / max(eyeSize[i], vec2(.01));
      local.z = openness;
      best = candidate;`)
 }
 part=once(part,'  return FAR;\n}','  return best;\n}')
 return s.slice(0,start)+part+s.slice(end)
})
console.log('ICY eye patch verified.')
