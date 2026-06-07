import { useState } from 'react'
import FileUpload from './components/FileUpload'
import ReportPreview from './components/ReportPreview'
import { processFiles } from './utils/processFiles'
import { generateReport } from './services/generateReport'
import { saveReportToNotion } from './services/notionService'
import './App.css'

function App() {
  const [files, setFiles] = useState([])
  const [report, setReport] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [savedUrl, setSavedUrl] = useState('')
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    if (files.length === 0) {
      setError('업로드할 파일을 먼저 선택해 주세요.')
      return
    }

    setIsGenerating(true)
    setError('')
    setSavedUrl('')

    try {
      const extractedText = await processFiles(files)
      const draft = await generateReport(extractedText)
      setReport(draft)
    } catch (err) {
      setError(err instanceof Error ? err.message : '보고서 생성 중 오류가 발생했습니다.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    setError('')
    setSavedUrl('')

    try {
      const result = await saveReportToNotion(report)
      setSavedUrl(result.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Notion 저장 중 오류가 발생했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>주간 업무 보고 자동화</h1>
        <p className="app-header__subtitle">
          업무 파일을 업로드하면 AI가 주간 보고서 초안을 작성하고 Notion에 저장합니다.
        </p>
      </header>

      <main className="app-main">
        <FileUpload files={files} onFilesChange={setFiles} />

        <div className="generate-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleGenerate}
            disabled={isGenerating || files.length === 0}
          >
            {isGenerating ? (
              <>
                <span className="spinner" aria-hidden="true" />
                보고서 생성 중…
              </>
            ) : (
              '보고서 생성'
            )}
          </button>
        </div>

        {error && !report && <p className="message message--error">{error}</p>}

        {(report || isGenerating) && (
          <ReportPreview
            report={report}
            onReportChange={setReport}
            onSave={handleSave}
            isSaving={isSaving}
            savedUrl={savedUrl}
            error={report ? error : ''}
          />
        )}
      </main>
    </div>
  )
}

export default App
