# Fix script for electron-builder winCodeSign symbolic link issue
# This script manually extracts and copies the necessary files

$ErrorActionPreference = "Stop"

$cacheDir = "$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign"
$archivePath = Join-Path $cacheDir "winCodeSign-2.6.0.7z"

if (-not (Test-Path $cacheDir)) {
    New-Item -ItemType Directory -Path $cacheDir -Force | Out-Null
}

# Download if not exists
if (-not (Test-Path $archivePath)) {
    Write-Host "Downloading winCodeSign..."
    $url = "https://github.com/electron-userland/electron-builder-binaries/releases/download/winCodeSign-2.6.0/winCodeSign-2.6.0.7z"
    Invoke-WebRequest -Uri $url -OutFile $archivePath
}

# Create extraction directory
$extractDir = Join-Path $cacheDir "winCodeSign-2.6.0"
if (-not (Test-Path $extractDir)) {
    New-Item -ItemType Directory -Path $extractDir -Force | Out-Null
}

# Find 7za executable
$sevenZip = Join-Path $PSScriptRoot "..\node_modules\7zip-bin\win\x64\7za.exe"
if (-not (Test-Path $sevenZip)) {
    Write-Error "7za.exe not found at $sevenZip"
    exit 1
}

# Extract without symbolic links
Write-Host "Extracting winCodeSign files..."
& $sevenZip x "-y" "-bsp1" $archivePath "-o$extractDir" | Out-Null

# Copy the necessary files to a flat directory that electron-builder expects
$targetDir = $cacheDir

# Copy Windows binaries
$winDir = Join-Path $extractDir "win"
if (Test-Path $winDir) {
    Copy-Item -Path "$winDir\*" -Destination $targetDir -Recurse -Force
    Write-Host "Copied Windows binaries"
}

# We can skip the darwin (macOS) symlinks since we're building on Windows
Write-Host "Done! winCodeSign files are ready."
