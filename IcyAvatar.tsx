import {useEffect,useMemo,useRef} from 'react'
import {validateAvatar,type AvatarDefinition,type AvatarMood,type AvatarState} from 'open-bot-avatar'
import {mountAvatar,type AvatarOptions,type MountedAvatar} from 'open-bot-avatar/dom'
import {fluffy} from 'open-bot-avatar/materials/fluffy'
import {glass} from 'open-bot-avatar/materials/glass'

export type Finish = 'fluffy' | 'glass' | 'flat'
export type IcyLook = {color:string;eyeColor:string;finish:Finish;depth:number;eyeSize:number;eyeSpacing:number;eyeY:number;follow:boolean}
export const DEFAULT_LOOK:IcyLook={color:'#0869ef',eyeColor:'#13213b',finish:'fluffy',depth:8,eyeSize:1.35,eyeSpacing:16,eyeY:45,follow:true}
const SHAPE='M8.5 64 C8.5 58 11 53 16 43 C24 27 33 20 44 20 C56 20 63 28 69 36 C75 43 78 43 84 47 C90 51 92 57 92 64 C92 73 85 77 76 77 H24 C14 77 8.5 72 8.5 64 Z'
const colorRE=/^#[0-9a-f]{6}$/i
const storageKey='icy-avatar-lab-v1'
export type SavedLook={mode:'custom';look:IcyLook;mood:AvatarMood}
export function readLook():SavedLook {
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
    if(saved && ['classic','winter','custom'].includes(saved.mode)) {
      const x=saved.look||{};const bounded=(n:unknown,min:number,max:number,fallback:number)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
      return {mode:'custom',mood:saved.mood==='happy'?'happy':'neutral',look:{color:colorRE.test(x.color)?x.color:DEFAULT_LOOK.color,eyeColor:colorRE.test(x.eyeColor)?x.eyeColor:DEFAULT_LOOK.eyeColor,finish:['fluffy','glass','flat'].includes(x.finish)?x.finish:DEFAULT_LOOK.finish,depth:bounded(x.depth,0,14,8),eyeSize:bounded(x.eyeSize,.8,1.7,1.35),eyeSpacing:bounded(x.eyeSpacing,12,20,16),eyeY:bounded(x.eyeY,41,51,45),follow:typeof x.follow==='boolean'?x.follow:true}}
    }
  }catch{}
  return {mode:'custom',mood:'neutral',look:{...DEFAULT_LOOK}}
}
export function storeLook(value:SavedLook) {try{localStorage.setItem(storageKey,JSON.stringify(value));return true}catch{return false}}
function makeDefinition(look:IcyLook):AvatarDefinition{
  const def:AvatarDefinition={version:1,id:'icy',name:'Icy',body:{path:SHAPE},eyes:{x:46,y:look.eyeY,spacing:look.eyeSpacing,scale:look.eyeSize}}
  const r=validateAvatar(def);return r.ok?r.value:{...def,eyes:{x:46,y:45,spacing:16,scale:1.35}}
}
export default function IcyAvatar({look,mood='neutral',state='idle',yaw=0,pitch=0,dragging=false,decorative=false,still=false}:{look:IcyLook;mood?:AvatarMood;state?:AvatarState;yaw?:number;pitch?:number;dragging?:boolean;decorative?:boolean;still?:boolean}){
  const host=useRef<HTMLSpanElement>(null),avatar=useRef<MountedAvatar|null>(null)
  const definition=useMemo(()=>makeDefinition(look),[look.eyeY,look.eyeSpacing,look.eyeSize])
  const options:AvatarOptions={definition,color:look.color,eyeColor:look.eyeColor,material:look.finish==='fluffy'?fluffy:look.finish==='glass'?glass:'flat',depth:look.depth,still,followPointer:!still&&look.follow&&!dragging,holdGaze:dragging,state,mood,view:{yaw,pitch},reducedMotion:'system',label:decorative?'':'Айси'}
  const latest=useRef(options);latest.current=options
  useEffect(()=>{
    const target=host.current!; const instance=mountAvatar(target,latest.current);avatar.current=instance
    return ()=>{instance.destroy();avatar.current=null}
  },[])
  useEffect(()=>{avatar.current?.update(options)})
  return <span ref={host} className="icy-live-avatar" aria-hidden={decorative||undefined}/>
}
