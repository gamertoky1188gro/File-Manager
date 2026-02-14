# React + Tailwind Cross-Platform File Manager (Windows/Linux)

This project is a modern **File Explorer style UI** built with React + Tailwind and designed to run on both Windows and Linux.

## Implemented in this codebase

- Folder navigation pane (Quick Access, This PC, Network, Recent)
- Tabbed browsing
- Breadcrumb address bar + integrated search
- Back/forward/up/refresh controls
- Multi-select with Ctrl/Shift
- New folder, rename, delete, permanent delete, copy/cut/paste
- Sort by name/date/size/type and optional group by type
- View mode selector (extra large → content)
- Show/hide hidden files, extensions, preview pane
- Dark mode
- Keyboard shortcuts (Ctrl+C/X/V, Ctrl+Shift+N, F2, Delete, Shift+Delete, Ctrl+T, Ctrl+W, F5, Alt+Up)

## Notes about advanced/native features

Items like NTFS permissions, SMB browsing, OneDrive sync status, ISO mount, EFS, BitLocker, recycle bin integration, context-menu shell extensions, and disk/device APIs need a native bridge.

Recommended wrappers:

- **Electron**: Node.js `fs` + OS APIs.
- **Tauri**: Rust commands for secure filesystem and system integration.

The React UI here is ready to connect to those native adapters.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
