@echo off
title DevBase
cd /d "%~dp0"

echo [DevBase] Iniciando Vite...
start "DevBase-Vite" /min cmd /c "npx vite"

echo [DevBase] Aguardando Vite na porta 5173...
:wait
timeout /t 1 /nobreak >nul
powershell -NoProfile -Command "try { Invoke-WebRequest http://localhost:5173 -TimeoutSec 1 -UseBasicParsing | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 goto wait

echo [DevBase] Vite pronto. Abrindo Electron...
start "DevBase" /d "%~dp0" node_modules\electron\dist\electron.exe .
