@echo off
start "" /b cmd /c "ping -n 2 127.0.0.1 >nul & start http://127.0.0.1:8000"
python -m http.server 8000 --bind 127.0.0.1 --directory "%~dp0."
pause
