@echo off
REM Build script for Windows Electron distribution
REM This script helps build the Windows version locally

echo ========================================
echo WeChat Chat Insight AI - Windows Build
echo ========================================
echo.

REM Check if running as administrator
net session >nul 2>&1
if %errorLevel% == 0 (
    echo [OK] Running as administrator
) else (
    echo [WARNING] Not running as administrator
    echo [INFO] Build may fail due to symbolic link permissions
    echo [INFO] Consider running as administrator or enabling Developer Mode
    echo.
)

REM Set environment variables to disable code signing
set CSC_IDENTITY_AUTO_DISCOVERY=false
set WIN_CSC_LINK=

echo [1/3] Building Electron app...
call npm run electron:build
if %errorLevel% neq 0 (
    echo [ERROR] Electron build failed
    exit /b 1
)

echo.
echo [2/3] Packaging Windows application...
REM Use npx to ensure we're using the local electron-builder
npx electron-builder --win --config.compression=normal
if %errorLevel% neq 0 (
    echo [WARNING] Packaging completed with errors
    echo [INFO] The unpacked application may still be available in release\win-unpacked
) else (
    echo [OK] Packaging completed successfully
)

echo.
echo [3/3] Checking build output...
if exist "release\win-unpacked\群聊洞察专家.exe" (
    echo [OK] Unpacked application: release\win-unpacked\群聊洞察专家.exe
    echo      Size:
    dir "release\win-unpacked\群聊洞察专家.exe" | find "群聊洞察专家.exe"
) else (
    echo [ERROR] Application executable not found
)

if exist "release\*.exe" (
    echo [OK] Installer:
    dir "release\*.exe"
)

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
echo Output directory: release\
echo.

pause
