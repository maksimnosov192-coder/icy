import {useContext,useEffect,useRef,useState,type PointerEvent} from 'react'
import {ArrowLeft,Check,RotateCcw,SlidersHorizontal,Eye,Settings2} from 'lucide-react'
import {Lang,useText} from './language'
import IcyAvatar,{DEFAULT_LOOK,readLook,storeLook,type SavedLook,type IcyLook,type Finish} from './IcyAvatar'
import type {AvatarMood,AvatarState} from 'open-bot-avatar'
import './icy-skins.css'
import './avatar-lab.css'

const palette=[['Белый','#eef3f8'],['Песочный','#b8754f'],['Красный','#f43f5e'],['Оранжевый','#ff7b32'],['Жёлтый','#f4bd38'],['Мята','#39c7a6'],['Ледяной синий','#0869ef'],['Голубой','#75baff'],['Лаванда','#9d88ed'],['Розовый','#f092a6'],['Графит','#414a60']]
const eyePalette=[['Чернильный','#13213b'],['Чёрный','#171717'],['Белый','#ffffff'],['Синий','#124aaf']]
const finishes:{id:Finish;name:string;desc:string}[]=[{id:'flat',name:'Матовый',desc:'Гладкий'},{id:'fluffy',name:'Мех',desc:'Мягкий'},{id:'glass',name:'Стекло',desc:'Ледяной'}]
const emotions:{id:AvatarState;name:string}[]=[{id:'idle',name:'Спокойный'},{id:'thinking',name:'Думает'},{id:'working',name:'Работает'},{id:'waiting',name:'Ждёт'},{id:'blocked',name:'Грустит'},{id:'done',name:'Радуется'}]
type Preset={name:string;color:string;finish:Finish;mood:AvatarMood;eyeColor?:string}
const presets:Preset[]=[
  {name:'Icy',color:'#0869ef',finish:'fluffy',mood:'neutral'},
  {name:'Glacier',color:'#75baff',finish:'glass',mood:'neutral'},
  {name:'Sunrise',color:'#f4bd38',finish:'flat',mood:'happy'},
  {name:'Blush',color:'#f092a6',finish:'fluffy',mood:'happy'},
  {name:'Mint',color:'#39c7a6',finish:'glass',mood:'happy'},
  {name:'Graphite',color:'#414a60',finish:'flat',mood:'neutral',eyeColor:'#ffffff'},
  {name:'Snow',color:'#eef3f8',finish:'fluffy',mood:'neutral'},
  {name:'Lavender',color:'#9d88ed',finish:'glass',mood:'neutral'},
  {name:'Sunset',color:'#ff7b32',finish:'flat',mood:'happy'}
]
const presetLook=(p:Preset,follow=true):IcyLook=>({...DEFAULT_LOOK,color:p.color,finish:p.finish,eyeColor:p.eyeColor??DEFAULT_LOOK.eyeColor,follow})

// Monochrome pictograms matched to the supplied Open Bot Avatar reference.
function MoodGlyph({happy=false}:{happy?:boolean}){
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">{happy?<path d="M3 15c0-3.1 1.65-4.9 3.7-4.9s3.7 1.8 3.7 4.9m3.2 0c0-3.1 1.65-4.9 3.7-4.9s3.7 1.8 3.7 4.9" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"/>:<><rect x="5.6" y="6" width="4.3" height="12" rx="2.15" fill="currentColor"/><rect x="14.1" y="6" width="4.3" height="12" rx="2.15" fill="currentColor"/></>}</svg>
}
function MaterialGlyph({finish}:{finish:Finish}){
  const rays=Array.from({length:25},(_,i)=>{const a=i*Math.PI*2/25,r1=7.1,r2=i%3===0?11.8:i%2===0?10.3:11.1;return <line key={i} x1={12+Math.cos(a)*r1} y1={12+Math.sin(a)*r1} x2={12+Math.cos(a+.045)*r2} y2={12+Math.sin(a+.045)*r2} stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>})
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">{finish==='glass'?<><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.9"/><path d="M7.1 8.3c.75-1.3 1.9-2 3.2-2.25" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"/><rect x="8.2" y="9.5" width="2.4" height="5.2" rx="1.2" fill="currentColor"/><rect x="13.4" y="9.5" width="2.4" height="5.2" rx="1.2" fill="currentColor"/></>:<>{finish==='fluffy'&&rays}<path fill="currentColor" fillRule="evenodd" d="M12 3.2a8.8 8.8 0 1 0 0 17.6 8.8 8.8 0 0 0 0-17.6ZM8.1 9.5a1.2 1.2 0 0 1 2.4 0v5a1.2 1.2 0 0 1-2.4 0v-5Zm5.4 0a1.2 1.2 0 0 1 2.4 0v5a1.2 1.2 0 0 1-2.4 0v-5Z"/></>}</svg>
}

function Range({label,value,min,max,step=1,onChange,format}:{label:string;value:number;min:number;max:number;step?:number;onChange:(value:number)=>void;format?:string}){
  return <label className="avatar-range"><span>{label}<output>{format??value}</output></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.currentTarget.value))}/></label>
}
function Swatches({label,colors,value,onChange}:{label:string;colors:string[][];value:string;onChange:(color:string)=>void}){
  return <div className="avatar-swatches" role="group" aria-label={label}>{colors.map(([name,color])=><button type="button" className="avatar-swatch" key={color} style={{background:color,color:color==='#ffffff'||color==='#eef3f8'?'#172338':'white'}} aria-label={name} title={name} aria-pressed={value.toLowerCase()===color} onClick={()=>onChange(color)}>{value.toLowerCase()===color&&<Check size={18} strokeWidth={2.6}/>}</button>)}<label className="avatar-custom-color" title="Свой цвет"><span>+</span><input aria-label={`Свой цвет: ${label}`} type="color" value={value} onChange={e=>onChange(e.currentTarget.value)}/></label></div>
}
export default function IcySkins({active=true}:{active?:boolean}){
  const lang=useContext(Lang),t=useText(),dialog=useRef<HTMLDialogElement>(null),entry=useRef<HTMLButtonElement>(null)
  const [saved,setSaved]=useState<SavedLook>(readLook)
  const [open,setOpen]=useState(false),[draft,setDraft]=useState<IcyLook>(saved.look)
  const [tab,setTab]=useState<'looks'|'settings'>('looks')
  const [mood,setMood]=useState<AvatarMood>(saved.mood),[state,setState]=useState<AvatarState>('idle')
  const [yaw,setYaw]=useState(0),[pitch,setPitch]=useState(0),[dragging,setDragging]=useState(false),[saveError,setSaveError]=useState(false)
  const drag=useRef<{x:number;y:number;yaw:number;pitch:number}|null>(null)
  const edit=(changes:Partial<IcyLook>)=>setDraft(p=>({...p,...changes}))
  function show(button:HTMLButtonElement){
    const p=dialog.current;if(!p||p.open)return;const rect=button.getBoundingClientRect()
    p.style.setProperty('--origin',`inset(${rect.top}px ${innerWidth-rect.right}px ${innerHeight-rect.bottom}px ${rect.left}px round 24px)`)
    setDraft({...saved.look});setTab('looks');setMood(saved.mood);setState('idle');setYaw(0);setPitch(0);setSaveError(false);setOpen(true);p.showModal()
  }
  function close(){const p=dialog.current;if(p?.open)p.close()}
  useEffect(()=>{if(new URLSearchParams(location.search).get('avatar')==='edit'&&entry.current)show(entry.current)},[])
  function save(){const next:SavedLook={mode:'custom',mood,look:{...draft}};if(!storeLook(next)){setSaveError(true);return}setSaved(next);close()}
  function reset(){setDraft({...DEFAULT_LOOK});setMood('neutral');setState('idle');setYaw(0);setPitch(0)}
  function onDragStart(e:PointerEvent<HTMLDivElement>){if(e.button!==0)return;drag.current={x:e.clientX,y:e.clientY,yaw,pitch};setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)}
  function onDragMove(e:PointerEvent<HTMLDivElement>){if(!drag.current)return;const d=drag.current;setYaw(Math.max(-Math.PI,Math.min(Math.PI,d.yaw+(e.clientX-d.x)/125)));setPitch(Math.max(-.55,Math.min(.55,d.pitch-(e.clientY-d.y)/260)))}
  function onDragEnd(){drag.current=null;setDragging(false)}
  function choosePreset(p:Preset){setDraft(presetLook(p));setMood(p.mood);setState('idle');setYaw(0);setPitch(0)}
  const activePreset=presets.find(p=>p.color===draft.color&&p.finish===draft.finish&&p.mood===mood&&(p.eyeColor??DEFAULT_LOOK.eyeColor)===draft.eyeColor)
  const title=['Выбрать образ Айси','Choose Icy’s look','Айсидің бейнесін таңдау'][lang]
  return <>
    <button ref={entry} className="nh-greeting avatar-lab-entry" aria-label={title} aria-haspopup="dialog" onClick={e=>show(e.currentTarget)}>
      <span className="nh-mascot">{!open&&<IcyAvatar look={saved.look} mood={saved.mood} decorative still={!active}/>}</span>
      <span className="avatar-entry-badge"><SlidersHorizontal size={15}/>Настроить</span>
    </button>
    <dialog ref={dialog} className="avatar-lab" aria-labelledby="avatar-lab-title" onCancel={e=>{e.preventDefault();close()}} onClose={()=>{setOpen(false);const url=new URL(location.href);if(url.searchParams.has('avatar')){url.searchParams.delete('avatar');history.replaceState(null,'',url)};entry.current?.focus()}}>
      {open&&<div className="avatar-lab-inner">
        <header className="avatar-lab-header">
          <button className="avatar-lab-back" title={t('Назад')} aria-label={t('Назад')} onClick={close}><ArrowLeft size={20}/></button>
          <h1 id="avatar-lab-title" className="avatar-sr-only">Твой Айси</h1>
          
        </header>
        <div className="avatar-lab-body">
          <section className="avatar-lab-stage" aria-label="Предпросмотр персонажа">
            <div className="avatar-stage-top">
              <div className="avatar-toolbar" role="group" aria-label="Настроение">
                <button aria-pressed={mood==='neutral'} aria-label="Спокойное лицо" title="Спокойное лицо" onClick={()=>setMood('neutral')}><MoodGlyph/></button>
                <button aria-pressed={mood==='happy'} aria-label="Улыбка" title="Улыбка" onClick={()=>setMood('happy')}><MoodGlyph happy/></button>
              </div>
              
              <div className="avatar-toolbar avatar-material-toolbar" role="group" aria-label="Материал">
                {finishes.map(f=><button key={f.id} title={f.name} aria-label={f.name} aria-pressed={draft.finish===f.id} onClick={()=>edit({finish:f.id})}><MaterialGlyph finish={f.id}/></button>)}
              </div>
              {(Math.abs(yaw)>.01||Math.abs(pitch)>.01)&&<button className="avatar-rotation-reset" title="Вернуть исходный ракурс" aria-label="Вернуть исходный ракурс" onClick={()=>{setYaw(0);setPitch(0)}}><RotateCcw size={17}/></button>}
            </div>
            <div aria-label="Предпросмотр. Потяни, чтобы повернуть" className={'avatar-stage-render '+(dragging?'is-dragging':'')} onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={onDragEnd} onLostPointerCapture={onDragEnd}>
              <div className="avatar-stage-floor" aria-hidden="true"/>
              <div className="avatar-stage-character"><IcyAvatar look={draft} mood={mood} state={state} yaw={yaw} pitch={pitch} dragging={dragging}/></div>
            </div>
            <div className="avatar-stage-bottom">
              <div className="avatar-emotions" role="group" aria-label="Состояние">{emotions.map(e=><button key={e.id} aria-pressed={state===e.id} onClick={()=>setState(e.id)}>{e.name}</button>)}</div>
              <div className="avatar-stage-actions"><button className="avatar-save" onClick={save}><Check size={18}/>Сохранить</button></div>
              {saveError&&<span role="alert">Не удалось сохранить образ. Проверь доступ к локальному хранилищу.</span>}
            </div>
          </section>
          <section className="avatar-lab-controls" aria-label="Настройки Айси">
            <div className="avatar-panel-nav">
              <div className="avatar-mode" role="group" aria-label="Раздел редактора"><button aria-pressed={tab==='looks'} onClick={()=>setTab('looks')}>Образы</button>{tab==='settings'&&<button aria-pressed onClick={()=>setTab('settings')}>Настройки</button>}</div>
              <button className="avatar-settings-icon" aria-pressed={tab==='settings'} aria-label="Точные настройки" title="Точные настройки" onClick={()=>setTab(tab==='looks'?'settings':'looks')}><Settings2 size={20}/></button>
            </div>
            <div className="avatar-lab-control-scroll">
              {tab==='looks'?<div className="avatar-preset-grid" aria-label="Коллекция образов">{presets.map(p=><button className="avatar-preset" key={p.name} aria-label={p.name} title={p.name} aria-pressed={activePreset?.name===p.name} onClick={()=>choosePreset(p)}>
                  <span className="avatar-preset-visual"><IcyAvatar look={presetLook(p,false)} mood={p.mood} decorative still/></span>
                </button>)}</div>:<>
                <div className="avatar-control-section"><div className="avatar-control-heading"><h3>Глаза</h3><span>{draft.eyeColor.toUpperCase()}</span></div><Swatches label="Цвет глаз" colors={eyePalette} value={draft.eyeColor} onChange={eyeColor=>edit({eyeColor})}/><Range label="Размер" value={draft.eyeSize} min={.8} max={1.7} step={.05} format={Math.round(draft.eyeSize*100)+'%'} onChange={eyeSize=>edit({eyeSize})}/><Range label="Расстояние" value={draft.eyeSpacing} min={12} max={20} onChange={eyeSpacing=>edit({eyeSpacing})}/><Range label="Высота" value={draft.eyeY} min={41} max={51} onChange={eyeY=>edit({eyeY})}/></div>
                <div className="avatar-control-section"><h3>Объём и ракурс</h3><Range label="Объём" value={draft.depth} min={0} max={14} onChange={depth=>edit({depth})}/><Range label="Угол поворота" value={Math.round(yaw*180/Math.PI)} min={-180} max={180} onChange={v=>setYaw(v*Math.PI/180)}/><label className="avatar-follow"><span><Eye size={18}/>Следить за курсором</span><input type="checkbox" checked={draft.follow} onChange={e=>edit({follow:e.currentTarget.checked})}/></label></div>
              </>}
            </div>
            <footer className="avatar-color-footer"><div className="avatar-color-swatches"><Swatches label="Цвет Айси" colors={palette} value={draft.color} onChange={color=>edit({color})}/></div><button className="avatar-palette-reset" aria-label="Сбросить образ" title="Сбросить образ" onClick={reset}><RotateCcw size={15}/></button></footer>
          </section>
        </div>
      </div>}
    </dialog>
  </>
}
