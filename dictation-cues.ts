export type Cue = { start: number; end: number; line: string }

export const demo: Cue[] = [
  'Did you hear that?',
  'I think it came from the book.',
  'But we left it locked.',
  'Look, the pages are turning on their own.',
  'Whatever you do, do not read it aloud.',
  'It is a little late for that.',
].map(line => ({line, start: 0, end: Infinity}))

export function normalize(line: string) {
  return line.normalize('NFKC').toLowerCase().replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

export function parseSubtitles(text: string): Cue[] {
  const cues: Cue[] = []
  const timestamp = '(?:\\d+:)?\\d{1,2}:\\d{2}[.,]\\d{1,3}'
  const timing = new RegExp('^(' + timestamp + ')\\s*-->\\s*(' + timestamp + ')')
  function seconds(time: string) {
    return time.replace(',', '.').split(':').reduce((total, part) => total * 60 + Number(part), 0)
  }
  for (const block of text.replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n')
    const index = lines.findIndex(line => timing.test(line.trim()))
    if (index < 0) continue
    const match = timing.exec(lines[index].trim())!
    const start = seconds(match[1])
    const end = seconds(match[2])
    const line = lines.slice(index + 1).join(' ').replace(/<[^>]*>|\{[^}]*\}|\[[^\]]*\]/g, '')
      .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim()
    if (end > start && normalize(line)) cues.push({start, end, line})
  }
  return cues.sort((a,b) => a.start - b.start)
}
