import { useRef, useState } from 'react'

const ACCEPT = '.txt,.md,.docx,.pdf'

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FileUpload({ files, onFilesChange }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const addFiles = (incoming) => {
    const next = Array.from(incoming)
    if (next.length === 0) return
    onFilesChange([...files, ...next])
  }

  const removeFile = (index) => {
    onFilesChange(files.filter((_, i) => i !== index))
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    addFiles(event.dataTransfer.files)
  }

  return (
    <section className="upload-section">
      <div
        className={`dropzone${isDragging ? ' dropzone--active' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
      >
        <p className="dropzone__title">파일을 드래그하거나 클릭하여 업로드</p>
        <p className="dropzone__hint">.txt, .md, .docx, .pdf · 여러 파일 선택 가능</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          hidden
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ''
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="file-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`} className="file-list__item">
              <div className="file-list__info">
                <span className="file-list__name">{file.name}</span>
                <span className="file-list__size">{formatFileSize(file.size)}</span>
              </div>
              <button
                type="button"
                className="file-list__remove"
                aria-label={`${file.name} 삭제`}
                onClick={() => removeFile(index)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
