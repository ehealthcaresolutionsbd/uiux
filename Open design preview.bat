@echo off
rem Starts a local web server for the Health Connect design boards and opens the board list.
cd /d "%~dp0"
start "" http://localhost:8080/index.html
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8080
) else (
  npx --yes http-server -p 8080 -c-1
)
