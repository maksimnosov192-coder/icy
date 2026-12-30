import {useLayoutEffect,useRef} from 'react'

/** A single retargetable, critically damped lens. No loop when the spring rests. */
export default function GlassSelection({value,selector='button[aria-pressed="true"]',instant=false}:{value:number|string;selector?:string;instant?:boolean}) {
  const ref=useRef<HTMLElement>(null)
  const state=useRef({position:[0,0,0,0],velocity:[0,0,0,0],target:[0,0,0,0],ready:false})
  useLayoutEffect(()=>{
    const el=ref.current,parent=el?.parentElement
    if(!el||!parent)return
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0,last=0
    const s=state.current
    function paint(){
      if(!el)return
      el.style.transform=`translate3d(${s.position[0]}px,${s.position[1]}px,0)`
      el.style.width=`${s.position[2]}px`;el.style.height=`${s.position[3]}px`
    }
    function tick(time:number){
      const dt=Math.min((time-(last||time-16))/1000,.032);last=time
      let resting=true
      for(let i=0;i<4;i++){
        const distance=s.target[i]-s.position[i]
        s.velocity[i]+=(400*distance-40*s.velocity[i])*dt
        s.position[i]+=s.velocity[i]*dt
        if(Math.abs(distance)>.08||Math.abs(s.velocity[i])>.08)resting=false
      }
      if(resting){s.position=[...s.target];s.velocity=[0,0,0,0]}
      paint();frame=resting?0:requestAnimationFrame(tick)
    }
    function measure(){
      if(!parent||!el)return
      const active=parent.querySelector<HTMLElement>(selector)
      if(!active){el.style.opacity="0";return}
      el.style.opacity="1"
      const a=active.getBoundingClientRect(),p=parent.getBoundingClientRect()
      s.target=[a.left-p.left-parent.clientLeft+parent.scrollLeft,a.top-p.top-parent.clientTop+parent.scrollTop,a.width,a.height]
      if(!s.ready||motion.matches||instant){s.position=[...s.target];s.velocity=[0,0,0,0];s.ready=true;paint();return}
      if(!frame){last=0;frame=requestAnimationFrame(tick)}
    }
    measure()
    const observer=new ResizeObserver(measure);observer.observe(parent)
    motion.addEventListener('change',measure)
    return()=>{observer.disconnect();cancelAnimationFrame(frame);motion.removeEventListener('change',measure)}
  },[value,selector,instant])
  return <i ref={ref} className="glass-nav-lens" aria-hidden="true"/>
}
