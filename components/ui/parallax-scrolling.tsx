"use client"
import { Component } from "@/components/ui/gradient-background-4"
import {useEffect,useRef} from "react"
import {ArrowDown} from "lucide-react"
import "./dive.css"

export function ParallaxComponent(){
  const root=useRef<HTMLElement>(null)
  useEffect(()=>{
    const node=root.current!
    function update(){
      const rect=node.getBoundingClientRect()
      const distance=rect.height-node.clientHeight/2
      const p=Math.min(1,Math.max(0,-rect.top/distance))
      node.style.setProperty("--p",String(p))
    }
    update()
    window.addEventListener("scroll",update,{passive:true})
    window.addEventListener("resize",update)
    return ()=>{
      window.removeEventListener("scroll",update)
      window.removeEventListener("resize",update)
    }
  },[])
  return <section ref={root} className="dive">
    <div className="scene">
      <Component />
      <div className="sky">
        <p>Подготовка к IELTS с Аружан</p>
        <h1>Isee</h1>
      </div>
      <div className="sea" aria-hidden="true">
        <svg className="ice" viewBox="0 0 800 880">
          <path fill="#fff" d="M0 300 65 242 146 223 205 128 256 117 304 49 358 30 380 0 453 82 511 99 565 162 616 151 671 236 747 254 800 300Z"/>
          <path fill="#b2eafa" d="M380 0 453 82 511 99 565 162 616 151 671 236 747 254 800 300H245L324 169Z"/>
          <path fill="#65c6e9" d="M380 0 402 118 450 215 511 99 565 162 507 300H283L356 143Z"/>
          <path fill="#338ec6" d="M380 0 401 118 450 215 402 187 368 300H282L356 143ZM511 99 492 222 507 300 565 162Z"/>
          <path fill="#daf8ff" d="M304 49 262 197 324 169 245 300H69L205 128 160 243Z M616 151 590 240 534 300H710L671 236Z"/>
          <path fill="#89d8f6" d="M205 128 160 243 69 300H0L146 223ZM304 49 241 247 160 300H245L262 197Z"/>
          <path fill="#197bb2" d="M0 300H800L737 450 633 529 562 708 434 827 380 860 246 680 180 628 96 465Z"/>
          <path fill="#40daec" d="M0 300H368L242 605 170 445ZM507 300H800L576 488Z"/>
          <path fill="#07518e" d="M368 300 507 300 434 827 380 860 246 680ZM576 488 737 450 633 529 562 708 434 827Z"/>
          <path fill="#00a6cb" d="M69 300H245L242 605ZM507 300 576 488 434 827Z"/>
        </svg>
        <div className="water"/>
        {Array.from({length:105},(_,i)=><i key={i} style={{left:(i*37.17)%100+'%',top:(i*23.74)%94+'%',width:2+i%6,opacity:.2+i%6/12,transform:'translateY(calc(var(--p) * -'+(i%8*4)+'svh))'}}/>)}
      </div>
      <div className="mist"/>
      <a href="#sections" className="jump">К разделам <ArrowDown size={18}/></a>
      <div className="osmo-credits">Референс · <a target="_blank" rel="noreferrer" href="https://www.osmo.supply/">Osmo</a></div>
    </div>
  </section>
}
