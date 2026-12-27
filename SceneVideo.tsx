import {useEffect, useRef, useState} from 'react'

type Clip = {clip: string; start: number; end: number}
type Player = {
  loadVideoById: (options: {videoId: string; startSeconds: number}) => void
  seekTo: (time: number, allowSeekAhead: boolean) => void
  playVideo: () => void
  pauseVideo: () => void
  getCurrentTime: () => number
  getPlayerState: () => number
  destroy: () => void
}
type Youtube = {Player: new (element: HTMLElement, options: object) => Player}
type Page = Window & {YT?: Youtube; onYouTubeIframeAPIReady?: () => void}
let api: Promise<Youtube> | undefined

function loadApi() {
  const page = window as Page
  if (page.YT?.Player) return Promise.resolve(page.YT)
  if (!api) {
    api = new Promise<Youtube>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      page.onYouTubeIframeAPIReady = () => resolve(page.YT!)
      script.onerror = () => {
        script.remove()
        api = undefined
        reject()
      }
      document.head.append(script)
    })
  }
  return api
}

export default function SceneVideo({scene, replay, onEnd, onError}: {
  scene: Clip; replay: number; onEnd: () => void; onError: () => void
}) {
  const loadedClip = useRef<string>(null)
  const host = useRef<HTMLDivElement>(null)
  const [player, setPlayer] = useState<Player>()
  const callbacks = useRef({onEnd, onError})
  callbacks.current = {onEnd, onError}

  useEffect(() => {
    const container = host.current!
    const slot = document.createElement('div')
    container.append(slot)
    let active = true
    let instance: Player | undefined
    const fail = () => { if (active) callbacks.current.onError() }
    const timeout = window.setTimeout(fail, 15000)
    loadApi().then(yt => {
      if (!active) return
      instance = new yt.Player(slot, {
        width: '100%', height: '100%',
        playerVars: {origin: location.origin, playsinline: 1, rel: 0, controls: 0, disablekb: 1, fs: 0, cc_load_policy: 0},
        events: {
          onReady: ({target}: {target: Player}) => {
            clearTimeout(timeout)
            if (active) setPlayer(target)
          },
          onError: fail,
        },
      })
    }).catch(fail)
    return () => {
      active = false
      clearTimeout(timeout)
      instance?.destroy()
      container.replaceChildren()
    }
  }, [])

  useEffect(() => {
    if (!player || !scene.clip) return
    if (loadedClip.current === scene.clip) {
      player.seekTo(scene.start, true)
      player.playVideo()
    } else {
      player.loadVideoById({videoId: scene.clip, startSeconds: scene.start})
      loadedClip.current = scene.clip
    }
    let started = false
    const timer = window.setInterval(() => {
      const time = player.getCurrentTime()
      const state = player.getPlayerState()
      if (state === 1 && time >= scene.start - 1 && time < scene.end) started = true
      if (started && (state === 0 || time >= scene.end - 0.1)) {
        clearInterval(timer)
        player.pauseVideo()
        callbacks.current.onEnd()
      }
    }, 80)
    return () => clearInterval(timer)
  }, [player, scene, replay])
  return <div className="dictation-screen scene-video" ref={host}/>
}
