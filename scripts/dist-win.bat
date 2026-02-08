@echo off
REM Build script for Windows Electron distribution
REM This script fixes the winCodeSign symbolic link issue

setlocal

REM Disable code signing
set CSC_IDENTITY_AUTO_DISCOVERY=false
set WIN_CSC_LINK=

REM Create electron-builder cache directory
set CACHE_DIR=%LOCALAPPDATA%\electron-builder\Cache\winCodeSign
if not exist "%CACHE_DIR%" mkdir "%CACHE_DIR%"

REM Download and extract winCodeSign if not already extracted
if not exist "%CACHE_DIR%\windows-10\x64\signtool.exe" (
    echo Downloading winCodeSign...
    curl -L -o "%CACHE_DIR%\winCodeSign.7z" "https://github.com/electron-userland/electron-builder-binaries/releases/download/winCodeSign-2.6.0/winCodeSign-2.6.0.7z"

    echo Extracting Windows binaries only...
    "%~dp0..\node_modules\7zip-bin\win\x64\7za.exe" x -y "%CACHE_DIR%\winCodeSign.7z" -i!windows-10\* -i!windows-6\* -i!openssl-ia32\* -i!rcedit-*.exe -i!appxAssets\* -o"%CACHE_DIR%"

    echo Done!
)

REM Run the build
call npm run electron:build && npx electron-builder --win

endlocal
