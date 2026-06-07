@echo off
chcp 65001 >nul
title 주간 업무 보고 자동화

cd /d "%~dp0weekly-report"
if errorlevel 1 (
  echo weekly-report 폴더를 찾을 수 없습니다.
  pause
  exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
  echo Node.js / npm이 설치되어 있지 않습니다.
  echo https://nodejs.org 에서 설치 후 다시 실행하세요.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo 의존성 패키지를 설치합니다...
  call npm install
  if errorlevel 1 (
    echo npm install 실패
    pause
    exit /b 1
  )
)

if not exist ".env" (
  if exist ".env.example" (
    copy /Y ".env.example" ".env" >nul
    echo .env 파일을 생성했습니다.
    echo .env 에 API 키를 입력한 뒤 다시 실행하세요.
    notepad ".env"
    pause
    exit /b 1
  ) else (
    echo .env 파일이 없습니다. API 키를 설정해 주세요.
    pause
    exit /b 1
  )
)

echo.
echo ========================================
echo   주간 업무 보고 자동화 - 개발 서버
echo   http://localhost:5173
echo   종료: 이 창에서 Ctrl+C
echo ========================================
echo.

timeout /t 2 /nobreak >nul
start "" "http://localhost:5173"

call npm run dev

if errorlevel 1 (
  echo.
  echo 서버 실행 중 오류가 발생했습니다.
  pause
  exit /b 1
)

pause
