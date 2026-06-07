import { Client } from '@notionhq/client'

const NOTION_TEXT_LIMIT = 2000
const NOTION_TITLE_PROPERTY = 'Name'

function normalizeDatabaseId(databaseId) {
  const cleaned = databaseId.replace(/-/g, '').trim()

  if (!/^[a-f0-9]{32}$/i.test(cleaned)) {
    throw new Error(
      'VITE_NOTION_DATABASE_ID 형식이 올바르지 않습니다. 32자리 Notion 데이터베이스 ID를 입력하세요.',
    )
  }

  return `${cleaned.slice(0, 8)}-${cleaned.slice(8, 12)}-${cleaned.slice(12, 16)}-${cleaned.slice(16, 20)}-${cleaned.slice(20)}`
}

function getNotionBaseUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/notion`
  }

  return 'http://localhost:5173/notion'
}

function getNotionClient() {
  const apiKey = import.meta.env.VITE_NOTION_API_KEY

  if (!apiKey) {
    throw new Error('VITE_NOTION_API_KEY가 .env에 설정되지 않았습니다.')
  }

  return new Client({
    auth: apiKey,
    baseUrl: getNotionBaseUrl(),
  })
}

function formatReportDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function splitTextChunks(text, limit = NOTION_TEXT_LIMIT) {
  const chunks = []

  for (let i = 0; i < text.length; i += limit) {
    chunks.push(text.slice(i, i + limit))
  }

  return chunks.length > 0 ? chunks : ['']
}

function buildTitleRichText(text) {
  return splitTextChunks(text).map((chunk) => ({
    type: 'text',
    text: { content: chunk },
  }))
}

export async function saveReportToNotion(reportText) {
  const rawDatabaseId = import.meta.env.VITE_NOTION_DATABASE_ID

  if (!rawDatabaseId?.trim()) {
    throw new Error('VITE_NOTION_DATABASE_ID가 .env에 설정되지 않았습니다.')
  }

  const databaseId = normalizeDatabaseId(rawDatabaseId)
  const notion = getNotionClient()
  const pageTitle = `${formatReportDate()} 주간보고`
  const titleContent = `${pageTitle}\n\n${reportText.trim() || '(내용 없음)'}`

  const page = await notion.pages.create({
    parent: { database_id: databaseId },
    properties: {
      [NOTION_TITLE_PROPERTY]: {
        title: buildTitleRichText(titleContent),
      },
    },
  })

  return {
    url: page.url,
    title: pageTitle,
  }
}
