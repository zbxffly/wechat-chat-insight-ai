# Electron Desktop Application

This project can be built as a desktop application using Electron.

## Development

### Web Development (Original)
```bash
npm run dev          # Start Vite dev server (http://localhost:3000)
npm run build        # Build for web
npm run preview      # Preview web build
```

### Electron Development
```bash
npm run electron:dev  # Start Electron in development mode with HMR
```

## Building

### Build for Production
```bash
npm run electron:build  # Build Electron application
npm run dist            # Build and package for current platform
npm run dist:win        # Build and package for Windows
npm run dist:mac        # Build and package for macOS
npm run dist:linux      # Build and package for Linux
```

## Output Locations

- **Development Build**: `out/` directory
- **Release Packages**: `release/` directory
  - Windows: `.exe` installer
  - macOS: `.dmg` disk image
  - Linux: `.AppImage` package

## Electron-Specific Features

### Native File Dialog
When running in Electron, the app uses native file dialogs:
- Windows: Standard Windows file picker
- macOS: Standard macOS file picker
- Linux: GTK file picker (on systems with GTK)

### Config Storage
Configuration is stored in the app's user data directory:
- **Windows**: `%APPDATA%/群聊洞察专家/ai-config.json`
- **macOS**: `~/Library/Application Support/群聊洞察专家/ai-config.json`
- **Linux**: `~/.config/群聊洞察专家/ai-config.json`

### No CORS Restrictions
AI API calls work without CORS issues in Electron.

## Application Icons

To customize the application icons, replace the placeholder files in `electron/resources/`:
- `icon.png` - 512x512 PNG icon (Linux)
- `icon.ico` - ICO icon (Windows)
- `icon.icns` - ICNS icon (macOS)

You can generate these from a single PNG using tools like:
- [electron-icon-builder](https://www.npmjs.com/package/electron-icon-builder)
- [Online ICO converter](https://convertico.com/)
- [Online ICNS converter](https://cloudconvert.com/png-to-icns)

```bash
npm install -g electron-icon-builder
electron-icon-builder --input=./path/to/icon.png --output=./electron/resources --flatten
```

## Troubleshooting

### Window doesn't open
- Check if port 3000 is already in use
- Try clearing the `out` and `dist` directories

### HMR not working
- Restart the dev server
- Check the console for errors

### Build fails
- Ensure all dependencies are installed: `npm install`
- Check Node.js version (should be 18+)
- Clear cache: `rm -rf node_modules out dist`

### Platform-specific issues
- **Windows**: May need Windows SDK for installer
- **macOS**: Need to code sign for distribution (optional for development)
- **Linux**: Most distributions work out of the box

## Architecture

```
electron/
├── main/
│   ├── index.ts          # Main process entry
│   ├── window.ts         # Window management
│   └── ipc/              # IPC handlers
│       ├── fileHandler.ts
│       └── configHandler.ts
├── preload/
│   └── index.ts         # Preload script
└── resources/
    └── icons/           # Application icons
```

## Security

- Context isolation enabled
- Node integration disabled
- Preload script with contextBridge for safe API exposure
- Local file system access restricted to user-selected files

## License

Same as the main project.
