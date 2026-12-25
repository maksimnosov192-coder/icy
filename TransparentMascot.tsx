import {useEffect,useRef} from 'react'

/** Remove only the near-white background connected to the frame boundary. */
export default function TransparentMascot(){
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const video=document.createElement('video');video.muted=true;video.loop=true;video.playsInline=true;video.src='./icy-video/graduate.mp4?v=2'
  const surface=canvas.current!,ctx=surface.getContext('2d',{willReadFrequently:true})!
  let frame=0,stopped=false,last=-1
  function draw(){
   if(stopped)return
   if(video.readyState>=2&&video.currentTime!==last){
    last=video.currentTime
    const w=400,h=Math.round(w*video.videoHeight/video.videoWidth)
    if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
    ctx.drawImage(video,0,0,w,h)
    const image=ctx.getImageData(0,0,w,h),d=image.data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0
    const add=(i:number)=>{if(i<0||i>=seen.length||seen[i])return;seen[i]=1;const p=i*4,min=Math.min(d[p],d[p+1],d[p+2]),max=Math.max(d[p],d[p+1],d[p+2]);if(min>190&&max-min<35)queue[tail++]=i}
    for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
    while(head<tail){const i=queue[head++];d[i*4+3]=0;if(i%w)add(i-1);if(i%w<w-1)add(i+1);add(i-w);add(i+w)}
    ctx.putImageData(image,0,0)
   }
   frame=requestAnimationFrame(draw)
  }
  video.addEventListener('loadeddata',draw,{once:true});void video.play().catch(()=>{})
  return()=>{stopped=true;cancelAnimationFrame(frame);video.pause();video.removeAttribute('src');video.load()}
 },[])
 return <canvas ref={canvas} className="transparent-mascot" role="img" aria-label="Айси поддерживает твою подготовку"/>
}
