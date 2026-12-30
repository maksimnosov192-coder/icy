import {useEffect, useRef, useState} from 'react'
import {ArrowLeft, Check, Eye, EyeOff, Play, RotateCcw, Volume2} from 'lucide-react'
import {chapters, scenes} from './potter-scenes'
import SceneVideo from './SceneVideo'
import racingArt from './racing-banner-art.json'
import './dictation.css'

type Game = { cues: typeof scenes }
type Props = {lang: number}

export default function Dictation({lang, onRace}: Props & {onRace: () => void}) {
  const t = (...labels: string[]) => labels[lang]
  const potterTitle = t('Гарри Поттер', 'Harry Potter', 'Гарри Поттер')
  const gameTitle = 'Movie Types'
  const [page, setPage] = useState<'games' | 'films' | 'scenes'>('games')
  const [completed, setCompleted] = useState<string[]>([])
  function startPotter(chapter?: typeof chapters[number]) {
    const selected = chapter ? scenes.filter(scene => scene.clip === chapter.clip) : scenes
    setGame({cues: selected})
  }
  const [game, setGame] = useState<Game | null>(null)
  if (game) return <Player game={game} lang={lang} back={() => setGame(null)} onComplete={clip => {
    setCompleted(previous => previous.includes(clip) ? previous : [...previous, clip])
  }}/>
  return <main className="desk dictation">
    <div className="dictation-wrap">
      <header className="game-header">
        {page !== 'games' && <button onClick={() => setPage(page === 'scenes' ? 'films' : 'games')}>
          <ArrowLeft size={18}/>{t('Назад', 'Back', 'Артқа')}
        </button>}
        <h1>{page === 'games' ? t('Игры', 'Games', 'Ойындар') : page === 'films' ? gameTitle : potterTitle}</h1>
        {page === 'scenes' && <button className="play-all" onClick={() => startPotter()}>
          <Play size={16} fill="currentColor"/>{t('Все сцены', 'All scenes', 'Барлық көрініс')}
        </button>}
      </header>
      {page === 'games' && <div className="game-tiles">
        <button className="game-tile watch-tile" onClick={() => setPage('films')}>
            <img src="./movie-types.png" alt=""/>
          <span>{gameTitle}</span>
        </button>
        <button className="game-tile race-tile" onClick={onRace}>
          <img src={racingArt.image} alt=""/>
          <span>Speaking Race</span>
        </button>
      </div>}
      {page === 'films' && <button className="game-tile film-tile" onClick={() => setPage('scenes')}>
        <img src={'https://i.ytimg.com/vi/'+chapters[0].clip+'/hqdefault.jpg'} alt=""/>
        <span>{potterTitle}</span>
        <small>{chapters.length} {t('сцен', 'scenes', 'көрініс')}</small>
      </button>}
      {page === 'scenes' && (
        <div className="scene-cards">
          {chapters.map(chapter => {
            const lines = scenes.filter(scene => scene.clip === chapter.clip)
            const done = lines.every(scene => completed.includes(scene.clip + scene.start))
            return <button key={chapter.clip} onClick={() => startPotter(chapter)}>
              <img src={'https://i.ytimg.com/vi/'+chapter.clip+'/hqdefault.jpg'} alt=""/>
              <span className="scene-card-info">
                <strong>{chapter.title[lang]}</strong>
                <small>{lines.length} {t(lines.length < 5 ? 'реплики' : 'реплик','lines','реплика')}</small>
              </span>
              <span className="scene-action">{done ? <Check size={18} aria-label={t('Пройдено','Complete','Аяқталды')}/> : <Play size={16} fill="currentColor"/>}</span>
            </button>
          })}
        </div>
      )}
    </div>
  </main>
}

function Player({game, lang, back, onComplete}: Props & {game: Game; back: () => void; onComplete: (clip: string) => void}) {
  const t = (...labels: string[]) => labels[lang]
  const input = useRef<HTMLInputElement>(null)
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState('')
  const [phase, setPhase] = useState<'ready'|'playing'|'waiting'|'error'>('ready')
  const [showLetters, setShowLetters] = useState(true)
  const [replay, setReplay] = useState(0)
  const keyAudio = useRef<AudioContext | null>(null)
  const cue = game.cues[index]
  const line = cue?.meaning[1]
  const correct = !!cue && typed.toLowerCase().replace(/’/g, "'") === line.toLowerCase()
  const finished = !cue

  useEffect(() => {
    if (!cue) return
    input.current?.focus({preventScroll: true})
    setPhase('playing')
  }, [cue, replay])

  useEffect(() => {
    if (!correct || (phase !== 'waiting' && phase !== 'error')) return
    const timer = setTimeout(() => {
      onComplete(cue.clip + cue.start)
      setTyped('')
      setIndex(index + 1)
    }, 2200)
    return () => clearTimeout(timer)
  }, [phase, correct, index])

  function playKeySound() {
    try {
      const AudioContextClass = window.AudioContext
      if (!AudioContextClass) return
      const context = keyAudio.current ?? new AudioContextClass()
      keyAudio.current = context
      if (context.state === 'suspended') void context.resume()
      const now = context.currentTime
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'triangle'
      oscillator.frequency.setValueAtTime(1650 + Math.random() * 350, now)
      oscillator.frequency.exponentialRampToValueAtTime(720, now + 0.018)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.002)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(now)
      oscillator.stop(now + 0.03)
    } catch { /* Audio remains optional when browser playback is unavailable. */ }
  }

  function restart() {
    setIndex(0)
    setTyped('')
    setReplay(value => value + 1)
    setPhase('ready')
  }
  return <main className="desk dictation">
    <div className="dictation-wrap dictation-player movie-player">
      <header>
        <button onClick={back}><ArrowLeft size={18}/>{t('Назад', 'Back', 'Артқа')}</button>
        <progress aria-label={t('Прогресс', 'Progress', 'Үлгерім')} value={Math.min(index+Number(correct),game.cues.length)} max={game.cues.length}/>
        <span>{Math.min(index+1,game.cues.length)} / {game.cues.length}</span>
        <button className="movie-icon" onClick={restart} aria-label={t('Начать заново','Restart','Қайта бастау')} title={t('Начать заново','Restart','Қайта бастау')}><RotateCcw size={19}/></button>
      </header>
      {cue && <SceneVideo scene={cue} replay={replay} onEnd={() => setPhase('waiting')} onError={() => setPhase('error')}/>}
      {finished ? <section className="dictation-result">
        <h2><Check size={24}/>{t('Сцена пройдена', 'Scene complete', 'Көрініс аяқталды')}</h2>
        <button onClick={restart}>{t('Ещё раз', 'Play again', 'Қайталау')}</button>
      </section> : <>
        <div className="potter-typing">
          <h2>{chapters.find(chapter => chapter.clip === cue.clip)?.title[lang]}</h2>
          <p lang="en">{showLetters || correct ? line : t('Напиши, что услышал', 'Type what you hear', 'Естігеніңді жаз')}</p>
          <label lang="en">
            <span aria-hidden="true">{Array.from(line, (letter, i) => {
              const matched = typed[i]?.toLowerCase().replace('’', "'") === letter.toLowerCase()
              const style = matched ? 'matched' : typed[i] ? 'mistake' : showLetters ? '' : 'concealed'
              return <span key={i} className={style}>{letter}</span>
            })}</span>
            <input ref={input} value={typed} maxLength={line.length} readOnly={correct} autoComplete="off" autoCorrect="off"
              autoCapitalize="off" spellCheck={false} aria-label={t('Введи реплику', 'Type the line', 'Репликаны жаз')}
              onChange={event => {
                if (event.target.value.length > typed.length) playKeySound()
                setTyped(event.target.value)
              }}/>
          </label>
          <div className="potter-meaning" aria-live="polite">
            {correct ? <><Check size={18}/>{cue.meaning[lang]}</> : phase === 'error' && <a target="_blank" rel="noreferrer" href={'https://www.youtube.com/watch?v='+cue.clip+'&t='+cue.start+'s'}>{t('Открыть на YouTube', 'Watch on YouTube', 'YouTube-тан көру')}</a>}
          </div>
          <div className="movie-tools">
            <button className="movie-icon" aria-pressed={showLetters} aria-label={t('Показать буквы','Show letters','Әріптерді көрсету')}
              title={showLetters ? t('Скрыть буквы','Hide letters','Әріптерді жасыру') : t('Показать буквы','Show letters','Әріптерді көрсету')}
              onClick={() => {setShowLetters(value => !value); input.current?.focus({preventScroll:true})}}>
              {showLetters ? <Eye size={21}/> : <EyeOff size={21}/>}
            </button>
            <button className="movie-icon" aria-label={t('Повторить фрагмент','Replay clip','Үзіндіні қайталау')}
              title={t('Повторить фрагмент','Replay clip','Үзіндіні қайталау')} onClick={() => setReplay(value => value + 1)}>
              <Volume2 size={21}/>
            </button>
          </div>
        </div>
      </>}
    </div>
  </main>
}
