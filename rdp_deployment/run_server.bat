@echo off
TITLE SocialNet API Server (Windows RDP)
echo ====================================================
echo Starting SocialNet API Server on Windows RDP...
echo ====================================================

cd ..

REM Check if node_modules exists, if not install
if not exist "node_modules\" (
    echo [INFO] Installing NPM dependencies...
    cmd /c npm install --omit=dev
)

REM Check if .env exists
if not exist ".env" (
    echo [WARNING] .env file not found! Copying from .env.example...
    copy .env.example .env
    echo Please update the MONGO_URI in .env with your MongoDB Atlas or local DB link.
    pause
)

echo [INFO] Starting Node.js server...
node src/server.js
pause
