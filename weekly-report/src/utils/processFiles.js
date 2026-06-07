import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import mammoth from 'mammoth'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error(`"${file.name}" 읽기 실패`))
    reader.readAsText(file)
  })
}

async function extractPdfText(file) {
  const buffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise
  const pages = []

  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const pageText = content.items.map((item) => item.str).join(' ')
    pages.push(pageText)
  }

  return pages.join('\n')
}

async function extractDocxText(file) {
  const buffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer: buffer })
  return result.value
}

async function extractTextFromFile(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()

  switch (ext) {
    case 'txt':
    case 'md':
      return readTextFile(file)
    case 'pdf':
      return extractPdfText(file)
    case 'docx':
      return extractDocxText(file)
    default:
      throw new Error(`지원하지 않는 파일 형식: ${file.name}`)
  }
}

/**
 * 업로드된 파일에서 텍스트를 추출한다.
 * LangChain으로 넘어가는 유일한 입력 경로 — 출처(input.files / dirHandle)만 바꾸면 됨.
 */
export async function processFiles(files) {
  const fileList = Array.from(files)

  if (fileList.length === 0) {
    throw new Error('처리할 파일이 없습니다.')
  }

  const sections = await Promise.all(
    fileList.map(async (file) => {
      const text = await extractTextFromFile(file)
      return `--- ${file.name} ---\n${text.trim()}`
    }),
  )

  return sections.join('\n\n')
}
