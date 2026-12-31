import {mascotImage} from './lib/examAssets'
import {useEffect, useRef} from 'react'

type Props = {src?: string; poster?: string; width?: number; still?: boolean; active?:boolean}

// Only remove background connected to the outside, keeping the whites of the eyes.
function removeBackground(ctx: CanvasRenderingContext2D, width: number, height: number, winter: boolean) {
  const image = ctx.getImageData(0, 0, width, height)
  const pixels = image.data
  const queue = new Int32Array(width * height)
  let head = 0, tail = 0
  function visit(index: number) {
    const p = index * 4
    if (!pixels[p + 3]) return
    const low = Math.min(pixels[p], pixels[p + 1], pixels[p + 2])
    const spread = Math.max(pixels[p], pixels[p + 1], pixels[p + 2]) - low
    if (low < (winter ? 222 : 190) || spread >= (winter ? 12 : 35)) return
    pixels[p + 3] = 0
    queue[tail++] = index
  }
  for (let x = 0; x < width; x++) {
    visit(x)
    visit((height - 1) * width + x)
  }
  for (let y = 0; y < height; y++) {
    visit(y * width)
    visit(y * width + width - 1)
  }
  while (head < tail) {
    const index = queue[head++]
    if (index % width) visit(index - 1)
    if (index % width < width - 1) visit(index + 1)
    if (index >= width) visit(index - width)
    if (index < width * (height - 1)) visit(index + width)
  }
  ctx.putImageData(image, 0, 0)
}

export default function TransparentMascot({src = './icy-video/graduate.mp4?v=2', poster, width = 400, still = false, active=true}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const playback=useRef<(active:boolean)=>void>(()=>{})
  const activeRef=useRef(active)
  activeRef.current=active
  useEffect(() => {
    const surface = canvas.current!
    const ctx = surface.getContext('2d', {willReadFrequently: true})!
    const image = new Image()
    const video = document.createElement('video')
    let frame = 0, last = -1
    function render(source: HTMLVideoElement | HTMLImageElement, w: number, h: number) {
      const crop = still && poster ? {x: 170, y: 12, w: 1120, h: 954} : {x: 0, y: 0, w, h}
      const height = Math.round(width * crop.h / crop.w)
      if (surface.width !== width || surface.height !== height) {
        surface.width = width
        surface.height = height
      }
      ctx.drawImage(source, crop.x, crop.y, crop.w, crop.h, 0, 0, width, height)
      removeBackground(ctx, width, height, !!poster)
    }
    image.onload = () => {
      if (last < 0) render(image, image.naturalWidth, image.naturalHeight)
    }
    image.src = poster || mascotImage
    function draw() {
      if(!activeRef.current)return
      if (video.readyState >= 2 && video.currentTime !== last) {
        last = video.currentTime
        render(video, video.videoWidth, video.videoHeight)
      }
      if (still) video.pause()
      else frame = requestAnimationFrame(draw)
    }
    if (!still && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.src = src
      playback.current=(enabled:boolean)=>{
        cancelAnimationFrame(frame)
        if(enabled){void video.play().catch(()=>{});draw()}else video.pause()
      }
      playback.current(activeRef.current)
    }
    return () => {
      playback.current=()=>{}
      image.onload = null
      cancelAnimationFrame(frame)
      video.removeEventListener('loadeddata', draw)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [src, poster, width, still])
  useEffect(()=>playback.current(active),[active])
  return <canvas ref={canvas} className="transparent-mascot" aria-hidden="true"/>
}
