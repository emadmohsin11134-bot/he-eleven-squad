@echo off
echo Starting The Eleven Squad server...
echo.
echo If you have Python installed, this will start a server on http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.
python -m http.server 8000
if errorlevel 1 (
    echo Python not found! Trying Node.js...
    npx http-server -p 8000
)
pause
