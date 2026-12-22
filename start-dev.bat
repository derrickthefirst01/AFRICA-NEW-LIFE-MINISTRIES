@echo off
setlocal
cd /d "%~dp0"

echo ============================================================
echo  Africa New Life Ministries - Bugesera Branch
echo  Starting backend and frontend development servers
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found. Install Node.js 18+ from https://nodejs.org
  pause
  exit /b 1
)

if not exist "backend\node_modules" (
  echo Installing backend dependencies...
  call npm --prefix backend install
  if errorlevel 1 goto :failed
)

if not exist "frontend\node_modules" (
  echo Installing frontend dependencies...
  call npm --prefix frontend install
  if errorlevel 1 goto :failed
)

if not exist "backend\.env" (
  echo [WARNING] backend\.env is missing. Copy backend\.env.example to backend\.env
  echo           and set JWT_SECRET before the API can start.
  echo.
)

echo Starting backend on http://localhost:5000 ...
start "ANLM Backend" /D "%~dp0backend" cmd /k npm run dev

echo Starting frontend on http://localhost:5173 ...
start "ANLM Frontend" /D "%~dp0frontend" cmd /k npm run dev

echo.
echo Waiting for the servers to start...
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo Backend:  http://localhost:5000/api/health
echo Frontend: http://localhost:5173
echo Admin:    http://localhost:5173/admin/login
echo.
echo Close the two server windows to stop the app.
endlocal
exit /b 0

:failed
echo.
echo [ERROR] Dependency installation failed. Check the messages above.
pause
exit /b 1
