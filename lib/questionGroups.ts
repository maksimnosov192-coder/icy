export const questionTypes = {
  completion: 'Gap Filling — заполнение пропусков',
  statements: 'True / False / Not Given — верно / неверно / нет информации',
  matching: 'Matching — сопоставление',
  choice: 'Multiple Choice — выбор ответа',
  other: 'Other Types — другие типы заданий',
} as const

export type QuestionType = keyof typeof questionTypes

export function questionGroups(text: string, start: number, end: number) {
  return text.trim().split(/(?=^Questions\s+\d+\s*[-–—]\s*\d+)/im).map(raw => {
    const heading = raw.match(/^Questions\s+(\d+)\s*[-–—]\s*(\d+)/i)
    const body = raw.slice(heading?.[0].length ?? 0).trimStart()
    const instruction = body.split('\n').slice(0, 4).join(' ').replace(/\s+/g, ' ')
    let type: QuestionType = 'other'
    if (/NOT GIVEN|agree with the (?:information|claims|views)/i.test(instruction)) type = 'statements'
    else if (/correct ending|correct heading|\bmatch\b|which (?:paragraph|section) contains/i.test(instruction)) type = 'matching'
    else if (/\bcomplete\b|write (?:no more than|one word)/i.test(instruction)) type = 'completion'
    else if (/choose (?:the correct letter|two|three|four|five|six|seven)/i.test(instruction)) type = 'choice'
    return {
      heading: heading?.[0],
      from: heading ? Number(heading[1]) - 1 : start,
      to: heading ? Number(heading[2]) : end,
      body,
      type,
    }
  })
}
