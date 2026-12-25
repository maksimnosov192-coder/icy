import {jsPDF} from 'jspdf'

export function downloadWritingPdf(year: number, test: number, task: number, answer: string) {
  const title = `Cambridge IELTS ${year} - Writing Test ${test} - Task ${task}`
  const pdf = new jsPDF()
  pdf.setProperties({title, subject: 'IELTS Writing practice answer'})
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(15)
  pdf.text(title, 18, 19, {maxWidth: 174})
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(11)
  const lines: string[] = pdf.splitTextToSize(answer.trim(), 174)
  let y = 33
  for (const line of lines) {
    if (y > 278) {
      pdf.addPage()
      y = 19
    }
    pdf.text(line, 18, y)
    y += 6
  }
  pdf.save(`ICY-Writing-${year}-Test-${test}-Task-${task}.pdf`)
}
