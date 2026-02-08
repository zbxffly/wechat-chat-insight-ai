# Package Windows Application for Distribution
# Creates a ZIP file from the unpacked directory

$ErrorActionPreference = "Stop"

$AppName = "群聊洞察专家"
$Version = "1.0.0"
$OutputDir = "release"
$UnpackedDir = Join-Path $OutputDir "win-unpacked"
$ZipFile = Join-Path $OutputDir "$AppName-Windows-$Version.zip"

Write-Host "========================================"  -ForegroundColor Cyan
Write-Host "Packaging Windows Application"           -ForegroundColor Cyan
Write-Host "========================================"  -ForegroundColor Cyan
Write-Host ""

$ExePath = Join-Path $UnpackedDir "$AppName.exe"

if (-not (Test-Path $ExePath)) {
    Write-Host "[ERROR] Application not found at $ExePath" -ForegroundColor Red
    Write-Host "Please run the build first: npm run dist:win" -ForegroundColor Yellow
    exit 1
}

Write-Host "[1/2] Creating ZIP archive..." -ForegroundColor Green
Write-Host "Source: $UnpackedDir"
Write-Host "Output: $ZipFile"
Write-Host ""

# Create the ZIP archive
Compress-Archive -Path "$UnpackedDir\*" -DestinationPath $ZipFile -Force

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Failed to create ZIP file" -ForegroundColor Red
    exit 1
}

Write-Host "[2/2] Verifying archive..." -ForegroundColor Green

if (Test-Path $ZipFile) {
    $FileSize = (Get-Item $ZipFile).Length
    Write-Host "[OK] Archive created successfully" -ForegroundColor Green
    Write-Host "     Size: $FileSize bytes"
} else {
    Write-Host "[ERROR] Archive file not found" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================"  -ForegroundColor Cyan
Write-Host "Package Complete!"                        -ForegroundColor Cyan
Write-Host "========================================"  -ForegroundColor Cyan
Write-Host ""
Write-Host "Distribution file: $ZipFile"
Write-Host ""
Write-Host "Users can:"
Write-Host "1. Extract the ZIP file"
Write-Host "2. Run $AppName.exe directly"
Write-Host ""
