import {useText} from './language'
import AnswerExplanation from "./components/ui/answer-explanation"
import RecordingPlayer from "./components/ui/recording-player"
import {useState} from 'react'

type Props = {
  transcript: string[][]
  marks: Record<string, number[]>
  explanations: Record<string, string>
  keys: string[]
  test: number
  sources?: string[]
  partial?: boolean
  answers: string[]
  statuses: Record<number,string>
}

export default function ListeningTranscript({transcript, marks, explanations, keys,test,sources,partial,answers,statuses}: Props) {
 const t=useText()
  const [part, setPart] = useState(0)
  const [question, setQuestion] = useState<number | null>(null)
  const firstQuestion = part * 10 + 1
  const numbers = Array.from({length: 10}, (_, index) => firstQuestion + index)
  const activeMarks = new Set(question ? (marks[question]??[]) : numbers.flatMap(number => marks[number] ?? []))
  return <section className="listening-review">
    <h3>{t("Транскрипт аудио")}</h3>
    <div className="transcript-parts" role="group" aria-label={t("Части аудиозаписи")}>
      {transcript.map((_, index) => <button key={index} aria-pressed={index === part} onClick={() => {setPart(index);setQuestion(null)}}>{t("Часть")} {index + 1}</button>)}
    </div>
    <div className="qa-audio-review"><RecordingPlayer key={part} src={sources?.[part]??`./listening/test${test}-part${part+1}.mp3`} seconds={0} label={t("Прослушать часть ещё раз")}/></div>
    {partial&&part===3&&<p role="note">{t("Транскрипт Part 4 в исходном PDF неполный. Полная аудиозапись доступна.")}</p>}
    <div className="transcript-columns">
      <div className="listening-transcript" lang="en" key={part}>
        {transcript[part].map((sentence, index) => <span key={index} className={/^[A-Z][A-Z ]{1,20}:/.test(sentence)?'qa-speaker-turn':undefined}>{activeMarks.has(index)
          ? <mark id={'transcript-line-' + index}>{sentence}</mark> : sentence}{' '}</span>)}
      </div>
      <div className="listening-explanations">
        {numbers.map(number => <article className="qa-review-item" data-status={statuses[number]} key={number}>
          <p className="transcript-answer-label"><strong>№ {number}</strong><span className="qa-status">{statuses[number]==='correct'?t("Верно"):statuses[number]==='wrong'?t("Неверно"):t("Пропущено")}</span></p><p className="qa-answer">{t("Твой ответ")}: <strong>{answers[number-1]||t("Нет ответа")}</strong></p><p className="qa-answer">{t("Правильный ответ")}: <strong>{keys[number-1].replaceAll('|',' / ')}</strong></p>
          <AnswerExplanation question={number} answer={keys[number-1].replaceAll('|',' / ')} onOpen={()=>setQuestion(number)}>
            <p lang="en">{explanations[number]||t("Для этого вопроса пока нет сверенного объяснения.")}</p>
            {marks[number]?.length > 0 && <button className="answer-reveal-transcript" onClick={event => {
              event.currentTarget.closest('dialog')?.close()
              setQuestion(number)
              requestAnimationFrame(() => document.getElementById('transcript-line-' + marks[number][0])?.scrollIntoView({block:'nearest'}))
            }}>{t("Показать в транскрипте")}</button>}
          </AnswerExplanation>
        </article>)}
      </div>
    </div>
  </section>
}

