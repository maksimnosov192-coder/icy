import format21 from "./reading-21-1-format.json"
import {Fragment} from "react"
import WordHelp from './TestWords'
import {useText} from './language'
import {questionGroups, type QuestionType} from './lib/questionGroups'

type Props = {
  formatted?: boolean
  text: string
  start: number
  end: number
  answers: string[]
  type?: QuestionType
  emphasis?: string[]
  onAnswer: (question: number, value: string) => void
  onFocus: (question: number) => void
}

export default function InlineQuestions({formatted=false,text, start, end, answers, type, emphasis, onAnswer, onFocus}: Props) {
  const t=useText()
  const groups = questionGroups(text, start, end)
  return <div className="inline-questions">{groups.map(({heading, body, from, to, type: groupType}, groupIndex) => {
    if (type && type !== groupType) return null
    const copy = body.replace(/^\s*[A-C]\s*\n?\s*(TRUE|FALSE|NOT GIVEN|YES|NO)\s*$/gm, '')
    const choices = groupType === 'statements'
      ? (/\bTRUE\b/.test(body) ? ['TRUE', 'FALSE', 'NOT GIVEN'] : ['YES', 'NO', 'NOT GIVEN'])
      : null
    const seen = new Set<number>()
    const compactCopy = copy.replace(/\n(?:[\t \r]*\n)+/g, '\n')
    return <section className="question-group" data-question-type={groupType} key={groupIndex}>
      {heading && <h2>{heading}</h2>}
      <div className={"question-copy"+(formatted?" formatted-question-copy":"")}>{(formatted?compactCopy.split("\n").filter(line=>line.trim()):[compactCopy]).map((line,lineIndex)=>{
        const title=formatted&&format21.headings.includes(line.trim())
        const bullet=formatted&&from===0&&/^(their |they |the first |were not)/.test(line)
        return <div key={lineIndex} className={formatted?(title?"exam-note-heading":bullet?"exam-note-item":"exam-copy-line"):undefined}>{title?<strong><WordHelp text={line}/></strong>:<Fragment>{line.split(/(?<!\d)(\d{1,2})(?!\d)/g).map((token, i) => {
        const question = Number(token) - 1
        if (i % 2 === 0 || question < from || question >= to || seen.has(question)) {
          return <WordHelp key={i} text={token} emphasis={emphasis}/>
        }
        seen.add(question)
        return <label className="inline-answer" id={'question-' + (question + 1)} key={i}>
          <b>{question + 1}</b>
          {choices ? <select aria-label={t('Ответ') + ' ' + (question + 1)} value={answers[question] || ''} onFocus={() => onFocus(question)} onChange={event => onAnswer(question, event.target.value)}>
            <option value="">{t("Выбрать")}</option>{choices.map(choice => <option key={choice}>{choice}</option>)}
          </select> : <input aria-label={t('Ответ') + ' ' + (question + 1)} value={answers[question] || ''} autoComplete="off" onFocus={() => onFocus(question)} onChange={event => onAnswer(question, event.target.value)}/>}
        </label>
      })}</Fragment>}</div>
      })}</div>
    </section>
  })}</div>
}
