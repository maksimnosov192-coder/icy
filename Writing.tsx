import {useText} from './language'
import SplitWorkspace from "./components/ui/split-workspace"
import TestProgress from './components/ui/test-progress'
import {useTestSession} from './TestSessionGuard'
import {useEffect, useLayoutEffect, useState, useRef} from 'react'
import newData from './writing-data-new.json'
import data3 from './writing-data-3.json'
import data4 from './writing-data-4.json'
import TestWords from './TestWords'
import {downloadWritingPdf} from './lib/writingPdf'
import './reading.css'
import './writing.css'

type Attempt = {answers: string[]; deadline: number | null; finished: boolean}
const minutes = 60 * 60 * 1000
const instructions = [
  'You should spend about 20 minutes on this task. Write at least 150 words.',
  'You should spend about 40 minutes on this task. Write at least 250 words.',
]
const minimumWords = [150, 250]
const emptyAttempt = (): Attempt => ({answers: ['', ''], deadline: null, finished: false})
const countWords = (text: string) => text.trim() ? text.trim().split(/\s+/).length : 0

export default function Writing({test, back, year = 21}: {test: number; back: () => void; year?: number}) {
 const t=useText()
  const figureDialog=useRef<HTMLDialogElement>(null)
  const key = 'icy-writing-' + year + '-' + test
  const data = (newData as Record<string, typeof data3>)[year + '-' + test] || (test === 3 ? data3 : data4)
  const [attempt, setAttempt] = useState<Attempt>(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null')
      if (value && Array.isArray(value.answers)) return value
    } catch {}
    return emptyAttempt()
  })
  const [task, choose] = useState(()=>{try{return localStorage.getItem(key+'-task')==='1'?1:0}catch{return 0}})
  const [now, setNow] = useState(Date.now)
  const [mobilePane, setMobilePane] = useState<'prompt' | 'answer'>('prompt')
  const expired = attempt.deadline !== null && now >= attempt.deadline
  const finished = attempt.finished || expired
  const answer = attempt.answers[task] || ''
  const remaining = Math.max(0, Math.ceil(((attempt.deadline ?? now + minutes) - now) / 1000))
  const clock = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0')

  useLayoutEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(attempt));localStorage.setItem(key+'-task',String(task)) } catch {}
  }, [attempt, key, task])
  useEffect(() => {
    if (!attempt.deadline || attempt.finished) return
    const deadline = attempt.deadline
    const tick = () => {
      const time = Date.now()
      setNow(time)
      if (time >= deadline) setAttempt(value => ({...value, finished: true}))
    }
    tick()
    const id = window.setInterval(tick, 250)
    window.addEventListener('focus', tick)
    return () => { window.clearInterval(id); window.removeEventListener('focus', tick) }
  }, [attempt.deadline, attempt.finished])
  const guard = useTestSession(!!attempt.deadline && !finished, 'Writing Test ' + test, () => {
    const saved = {...attempt, finished: true}
    try { localStorage.setItem(key, JSON.stringify(saved)) } catch {}
    setAttempt(saved)
  })

  const chooseTask = (index: number) => { choose(index); setMobilePane('prompt') }
  const taskPrompt = data.tasks[task]
    .replace(/^\s*You should spend about \d+ minutes on this task\.\s*/i, '')
    .replace(/\s*Write at least \d+ words\.\s*$/i, '')
    .split(/\n\s*\n/).map(p=>p.replace(/\s*\n\s*/g,' ').trim()).join('\n\n')
  return <main className={'desk reading writing' + (attempt.deadline ? ' test-session' : '')} >
    <header>
      <button onClick={() => guard.exit(back)}>← {t("К тестам")}</button>
      <h1>Cambridge IELTS {year} · Writing Test {test}</h1>
      {attempt.deadline && !finished && <><strong className="reading-timer" role="timer">{clock}</strong><button className="test-submit-top" onClick={guard.finish}>{t("Завершить тест")}</button></>}
    </header>
    {!attempt.deadline ? <section className="reading-start">
      <small>ACADEMIC WRITING</small>
      <h1>Writing Test {test}</h1>
      <p>{t("2 задания · 60 минут")}</p>
      <p>{t("На первое задание отведи около 20 минут, на второе — 40 минут. Таймер общий для двух заданий.")}</p>
      <button onClick={() => {
        const time = Date.now()
        setNow(time)
        setAttempt({...emptyAttempt(), deadline: time + minutes})
      }}>{t("Начать тест")}</button>
    </section> : finished ? <section className="reading-results">
      <header className="exam-review-heading">
        <h2>{expired ? t("Время вышло") : t("Тест завершён")}</h2>
        <button className="exam-review-retry" onClick={() => {chooseTask(0);setAttempt(emptyAttempt())}}>{t("Пройти ещё раз")}</button>
      </header>
      <p>{t("Твои ответы сохранены в этом браузере.")}</p>
      {minimumWords.map((minimum, index) => {
        const text = attempt.answers[index] || ''
        const count = countWords(text)
        return <article className="writing-result" key={index}>
          <h3>{t("Задание")} {index + 1} · Слов: {count}</h3>
          <p>{count >= minimum ? t("Минимальный объём достигнут") : `${t("Рекомендуемый минимум")}: ${minimum}`}</p>
          <pre>{text || t("Нет ответа")}</pre>
          {text.trim()&&<button onClick={() => downloadWritingPdf(year, test, index + 1, text)}>{t("Скачать PDF")}</button>}
        </article>
      })}
    </section> : <>
      <TestProgress label={t("Задания Writing")} active={task} steps={minimumWords.map((_,index)=>({id:index,label:t('Задание')+' '+(index+1)}))} onSelect={chooseTask}/>
      <div className="mobile-writing-switch" role="group" aria-label="Панели Writing">
        <button aria-pressed={mobilePane==='prompt'} onClick={() => setMobilePane('prompt')}>{t("Задание")}</button>
        <button aria-pressed={mobilePane==='answer'} onClick={() => setMobilePane('answer')}>{t("Ответ")}</button>
      </div>
      <SplitWorkspace resetKey={task} storageKey="icy-writing-split-ratio" className="reading-columns writing-columns" writingPane={mobilePane}>
        <section className="writing-prompt">
          <div className="writing-instructions"><h2>{t("Инструкция")}</h2><p><TestWords text={instructions[task]}/></p></div>
          <h3>{t("Задание")} {task + 1}</h3>
          <pre lang="en"><TestWords text={taskPrompt}/></pre>
          {task===0&&data.image&&<><button type="button" className="writing-figure-link" onClick={()=>figureDialog.current?.showModal()} aria-label={t("Открыть иллюстрацию крупнее")}><img className="writing-figure" src={data.image} alt={t("Иллюстрация к заданию 1")}/></button><dialog ref={figureDialog} className="writing-figure-dialog"><button autoFocus onClick={()=>figureDialog.current?.close()}>{t("Закрыть")}</button><img src={data.image} alt={t("Иллюстрация к заданию 1")}/></dialog></>}
        </section>
        <section className="writing-response">
          <label htmlFor="writing-answer"><strong>{t("Твой ответ")} · {t("Задание")} {task + 1}</strong></label>
          <p className="writing-count" aria-live="polite">{t("Слов")}: {countWords(answer)} · {t("минимум")} {minimumWords[task]}</p>
          <textarea lang="en" id="writing-answer" value={answer} spellCheck={false} placeholder={t("Напиши ответ на английском…")} onChange={event => {
            const text = event.target.value
            setAttempt(value => {
              if (value.deadline && Date.now() >= value.deadline) return {...value, finished: true}
              const answers = [...value.answers]
              answers[task] = text
              return {...value, answers}
            })
          }}/>
          <small>{t("Черновик сохраняется в этом браузере.")}</small>
        </section>
      </SplitWorkspace>

    </>}
  </main>
}
