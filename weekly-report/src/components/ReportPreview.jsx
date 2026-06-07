export default function ReportPreview({
  report,
  onReportChange,
  onSave,
  isSaving,
  savedUrl,
  error,
}) {
  return (
    <section className="report-section">
      <h2>보고서 미리보기</h2>
      <p className="report-section__hint">생성된 내용을 확인하고 필요하면 직접 수정하세요.</p>

      <textarea
        className="report-textarea"
        value={report}
        onChange={(event) => onReportChange(event.target.value)}
        rows={18}
        placeholder="보고서가 여기에 표시됩니다."
      />

      <div className="report-actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={onSave}
          disabled={isSaving || !report.trim()}
        >
          {isSaving ? '저장 중…' : 'Notion에 저장'}
        </button>
      </div>

      {error && <p className="message message--error">{error}</p>}

      {savedUrl && (
        <p className="message message--success">
          저장 완료!{' '}
          <a href={savedUrl} target="_blank" rel="noreferrer">
            Notion 페이지 열기
          </a>
        </p>
      )}
    </section>
  )
}
