@echo off
setlocal enabledelayedexpansion

echo FitTrack AI: installing dependencies...
call npm install
if errorlevel 1 exit /b 1

echo Installing server dependencies...
pushd server
call npm install
if errorlevel 1 exit /b 1
popd

echo Installing client dependencies...
pushd client
call npm install
if errorlevel 1 exit /b 1
popd

if not exist server\.env (
  echo Creating server\.env from .env.example
  copy /Y .env.example server\.env >nul
)

if not exist client\.env (
  echo Creating client\.env from client\.env.example
  copy /Y client\.env.example client\.env >nul
)

echo Starting FitTrack AI (server :5000, client :3000)...
call npm run dev
