@echo off
REM Package the Windows application for distribution
REM This creates a ZIP file from the unpacked directory

setlocal

set APP_NAME=群聊洞察专家
set VERSION=1.0.0
set OUTPUT_DIR=release
set UNPACKED_DIR=%OUTPUT_DIR%\win-unpacked
set ZIP_FILE=%OUTPUT_DIR%\%APP_NAME%-Windows-%VERSION%.zip

echo ========================================
echo Packaging Windows Application
echo ========================================
echo.

if not exist "%UNPACKED_DIR%\%APP_NAME%.exe" (
    echo [ERROR] Application not found at %UNPACKED_DIR%\%APP_NAME%.exe
    echo Please run the build first: npm run dist:win
    exit /b 1
)

echo [1/2] Creating ZIP archive...
echo Source: %UNPACKED_DIR%
echo Output: %ZIP_FILE%
echo.

REM Use PowerShell to create ZIP (built into Windows)
powershell -Command "Compress-Archive -Path '%UNPACKED_DIR%\*' -DestinationPath '%ZIP_FILE%' -Force"

if %errorLevel% neq 0 (
    echo [ERROR] Failed to create ZIP file
    exit /b 1
)

echo [2/2] Verifying archive...
if exist "%ZIP_FILE%" (
    echo [OK] Archive created successfully
    for %%A in ("%ZIP_FILE%") do echo      Size: %%~zA bytes
) else (
    echo [ERROR] Archive file not found
    exit /b 1
)

echo.
echo ========================================
echo Package Complete!
echo ========================================
echo.
echo Distribution file: %ZIP_FILE%
echo.
echo Users can:
echo 1. Extract the ZIP file
echo 2. Run %APP_NAME%.exe directly
echo.

endlocal
