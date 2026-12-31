import {useContext, useRef, useState} from 'react'
import {ArrowLeft, Check} from 'lucide-react'
import {Lang, useText} from './language'
import TransparentMascot from './TransparentMascot'
import winterImage from './winter-icy.png'
import winterVideo from './winter-icy.mp4'
import './icy-skins.css'

const storageKey = 'icy-home-skin'

export default function IcySkins({active=true}:{active?:boolean}) {
  const language = useContext(Lang)
  const t = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [winter, setWinter] = useState(() => {
    try { return localStorage.getItem(storageKey) === 'winter' }
    catch { return false }
  })
  const title = ['Айси', 'Icy', 'Айси'][language]
  const skins = [
    {id: 'classic', name: ['Оригинальный Айси', 'Original Icy', 'Түпнұсқа Айси'][language]},
    {id: 'winter', name: ['Зимний Айси', 'Winter Icy', 'Қысқы Айси'][language]},
  ]

  function showWardrobe(button: HTMLButtonElement) {
    const panel = dialog.current!
    const rect = button.getBoundingClientRect()
    panel.style.setProperty('--origin', `inset(${rect.top}px ${window.innerWidth - rect.right}px ${window.innerHeight - rect.bottom}px ${rect.left}px round 24px)`)
    setOpen(true)
    panel.showModal()
  }

  function closeWardrobe() {
    const panel = dialog.current!
    if (panel.dataset.closing) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      panel.close()
      return
    }
    panel.dataset.closing = 'true'
    const animation = panel.animate([
      {clipPath: 'inset(0 round 0px)'},
      {clipPath: panel.style.getPropertyValue('--origin')},
    ], {duration: 260, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'})
    animation.onfinish = () => {
      panel.close()
      animation.cancel()
      delete panel.dataset.closing
    }
  }

  function select(useWinter: boolean) {
    setWinter(useWinter)
    try { localStorage.setItem(storageKey, useWinter ? 'winter' : 'classic') }
    catch { /* The choice still works for the current page. */ }
  }

  return <>
    <button className="nh-greeting" aria-label={['Выбрать образ Айси', 'Choose Icy’s look', 'Айсидің бейнесін таңдау'][language]} aria-haspopup="dialog"
      onClick={event => showWardrobe(event.currentTarget)}>
      <span className="nh-mascot">
        {winter
          ? <TransparentMascot src={winterVideo} poster={winterImage} width={600} active={active}/>
          : <TransparentMascot active={active}/>}
      </span>
    </button>
    <dialog className="skin-picker" ref={dialog} aria-labelledby="skin-title"
      onCancel={event => {event.preventDefault(); closeWardrobe()}}
      onClose={() => setOpen(false)}>
      <div>
        <header>
          <button onClick={closeWardrobe}><ArrowLeft size={18}/>{t('Назад')}</button>
          <h2 id="skin-title">{title}</h2>
        </header>
        <div className="skin-layout">
          <div className="skin-preview">
            {open && (winter
              ? <TransparentMascot src={winterVideo} poster={winterImage} width={1200}/>
              : <TransparentMascot width={800}/>)}
          </div>
          <section>
            {open && skins.map(skin => {
              const isWinter = skin.id === 'winter'
              const selected = isWinter === winter
              return <button key={skin.id} className="skin-option" aria-pressed={selected}
                onClick={() => select(isWinter)}>
                <TransparentMascot poster={isWinter ? winterImage : undefined} width={320} still/>
                <strong>{skin.name}</strong>
                {selected && <span aria-hidden="true"><Check size={15} strokeWidth={3}/></span>}
              </button>
            })}
          </section>
        </div>
      </div>
    </dialog>
  </>
}
