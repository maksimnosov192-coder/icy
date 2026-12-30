import {useEffect, useRef} from 'react'
import mascot from './graduate-mascot.json'

type Props = {src?: string; poster?: string; width?: number; still?: boolean}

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

export default function TransparentMascot({src = './icy-video/graduate.mp4?v=2', poster, width = 400, still = false}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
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
    image.src = poster || mascot.image
    function draw() {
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
      video.addEventListener('loadeddata', draw, {once: true})
      void video.play().catch(() => {})
    }
    return () => {
      image.onload = null
      cancelAnimationFrame(frame)
      video.removeEventListener('loadeddata', draw)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [src, poster, width, still])
  return <canvas ref={canvas} className="transparent-mascot" aria-hidden="true"/>
}
