import { PromptTemplate } from '@langchain/core/prompts'

const OLLAMA_BASE_URL = 'http://localhost:11434'
const OLLAMA_GENERATE_URL = `${OLLAMA_BASE_URL}/api/generate`
const OLLAMA_MODEL = 'exaone3.5:7.8b'

const REPORT_PROMPT = PromptTemplate.fromTemplate(`당신은 주간 업무 보고서 작성 전문가입니다.
반드시 한국어로 답변해줘.
아래는 이번 주 업무 관련 원본 자료입니다. 이 내용을 바탕으로 한국어 주간 업무 보고서 초안을 작성하세요.

반드시 아래 3개 섹션으로 구성하세요. 각 섹션 제목은 그대로 사용하세요.

## 이번 주 성과
(완료한 업무, 성과, 결과를 bullet point로 정리)

## 진행 중 업무
(현재 진행 중인 업무와 상태를 bullet point로 정리)

## 다음 주 계획
(다음 주 예정 업무를 bullet point로 정리)

원본에 없는 내용은 추측하지 말고, 자료가 부족한 섹션은 "해당 내용 없음"으로 표시하세요.

--- 원본 자료 ---
{text}`)

export async function generateReport(extractedText) {
  const prompt = await REPORT_PROMPT.format({ text: extractedText })

  const response = await fetch(OLLAMA_GENERATE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.3,
      },
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    throw new Error(`Ollama API 오류 (${response.status}): ${errorBody}`)
  }

  const data = await response.json()
  return data.response
}
