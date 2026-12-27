import AnswerExplanation from "./components/ui/answer-explanation"
import {useState} from 'react'

type Props = {
  transcript: string[][]
  marks: Record<string, number[]>
  explanations: Record<string, string>
  keys: string[]
}

export default function ListeningTranscript({transcript, marks, explanations, keys}: Props) {
  const [part, setPart] = useState(0)
  const [question, setQuestion] = useState<number | null>(null)
  const firstQuestion = part * 10 + 1
  const numbers = Array.from({length: 10}, (_, index) => firstQuestion + index)
  const activeMarks = new Set(question ? marks[question] : numbers.flatMap(number => marks[number] ?? []))
  return <section className="listening-review">
    <h3>Транскрипт аудио</h3>
    <div className="transcript-parts" role="group" aria-label="Части аудиозаписи">
      {transcript.map((_, index) => <button key={index} aria-pressed={index === part} onClick={() => {setPart(index);setQuestion(null)}}>Часть {index + 1}</button>)}
    </div>
    <div className="transcript-columns">
      <div className="listening-transcript" lang="en" key={part}>
        {transcript[part].map((sentence, index) => <span key={index}>{activeMarks.has(index)
          ? <mark id={'transcript-line-' + index}>{sentence}</mark> : sentence}{' '}</span>)}
      </div>
      <div className="listening-explanations">
        {numbers.map(number => <article key={number}>
          <p className="transcript-answer-label">{number}. {keys[number-1].replaceAll('|',' / ')}</p>
          <AnswerExplanation question={number} answer={keys[number-1].replaceAll('|',' / ')} onOpen={()=>setQuestion(number)}>
            <p lang="en">{explanations[number]||'Для этого вопроса пока нет сверенного объяснения.'}</p>
            {marks[number]?.length > 0 && <button className="answer-reveal-transcript" onClick={event => {
              event.currentTarget.closest('dialog')?.close()
              setQuestion(number)
              requestAnimationFrame(() => document.getElementById('transcript-line-' + marks[number][0])?.scrollIntoView({block:'nearest'}))
            }}>Показать в транскрипте</button>}
          </AnswerExplanation>
        </article>)}
      </div>
    </div>
  </section>
}
