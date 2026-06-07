# 주간 업무 보고 자동화

업무 파일을 업로드하면 로컬 LLM(Ollama)으로 주간 보고서 초안을 생성하고, Notion 데이터베이스에 저장하는 웹 앱입니다.

## 기술 스택

- React + Vite
- Ollama (로컬 LLM, `exaone3.5:7.8b`)
- LangChain (`PromptTemplate`)
- Notion API

## 주요 기능

1. **파일 업로드** — `.txt`, `.md`, `.docx`, `.pdf` 드래그앤드롭 / 다중 선택
2. **텍스트 추출** — `processFiles(files)` 함수로 통합 처리
3. **보고서 생성** — 이번 주 성과 / 진행 중 업무 / 다음 주 계획 3단 구조
4. **미리보기 및 수정** — 생성 결과를 직접 편집
5. **Notion 저장** — DB `Name` 속성에 보고서 저장

## 사전 요구 사항

- [Node.js](https://nodejs.org/) (npm 포함)
- [Ollama](https://ollama.com/) 실행 중
- Notion Integration 및 대상 데이터베이스 연결

### Ollama 모델 설치

```bash
ollama pull exaone3.5:7.8b
```

## 설치 및 실행

### 1. 의존성 설치

```bash
cd weekly-report
npm install
```

### 2. 환경 변수 설정

`weekly-report/.env.example`을 복사해 `.env` 파일을 만듭니다.

```bash
copy .env.example .env
```

`.env` 예시:

```env
VITE_NOTION_API_KEY=your-notion-integration-token
VITE_NOTION_DATABASE_ID=your-notion-database-id
```

| 변수 | 설명 |
|------|------|
| `VITE_NOTION_API_KEY` | Notion Integration 시크릿 토큰 |
| `VITE_NOTION_DATABASE_ID` | 저장할 Notion DB ID (32자리) |

### 3. Notion 설정

1. [Notion Integrations](https://www.notion.so/my-integrations)에서 Integration 생성
2. 대상 데이터베이스 페이지 → **연결** → Integration 추가
3. DB에 `Name`(Title) 속성이 있어야 합니다

### 4. 개발 서버 실행

**Windows (배치 파일):**

```
주간보고_실행.bat
```

**또는 수동 실행:**

```bash
cd weekly-report
npm run dev
```

브라우저: http://localhost:5173

## 프로젝트 구조

```
├── README.md
├── 주간보고_실행.bat          # Windows 실행 스크립트
└── weekly-report/
    ├── src/
    │   ├── components/        # FileUpload, ReportPreview
    │   ├── services/          # generateReport, notionService
    │   ├── utils/
    │   │   └── processFiles.js   # 파일 텍스트 추출 (교체 지점)
    │   └── App.jsx
    ├── vite.config.js         # Notion CORS 프록시 (/notion)
    └── .env.example
```

## 아키텍처 메모

나중에 **폴더 감지** 방식으로 업그레이드할 때 변경되는 것은 `processFiles(files)`에 넘기는 `files`의 출처뿐입니다.

- v1: `input.files` → `processFiles(files)` → Ollama → Notion
- v2: `dirHandle.values()` → `processFiles(files)` → (동일)

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
