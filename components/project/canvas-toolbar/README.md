# Canvas Toolbar

A compact, floating toolbar for the infinite canvas with essential editing tools.

## Features

### 1. **Undo/Redo**
- Undo last action: `Ctrl+Z` (Windows) / `Cmd+Z` (Mac)
- Redo: `Ctrl+Y` or `Ctrl+Shift+Z` (Windows) / `Cmd+Shift+Z` (Mac)
- Visual feedback when actions are available

### 2. **Tool Modes**
- **Select Mode (V)**: Default cursor for selecting and interacting with frames
- **Pan Mode (H)**: Hand cursor for dragging the canvas view
- **Add Frame Mode (F)**: Crosshair cursor for creating new frames with a click

### 3. **Zoom Controls**
- Zoom In: Click `+` button or press `+` key
- Zoom Out: Click `-` button or press `-` key
- Current zoom percentage displayed in the center
- Range: 10% - 500%

## Design Philosophy

- **Compact**: Minimal space usage with icon-only buttons
- **Centered**: Positioned at top-center for easy access
- **Tooltips**: Helpful hints on hover with keyboard shortcuts
- **Visual Feedback**: Active tool mode is highlighted
- **Keyboard First**: All actions have keyboard shortcuts

## Customization

The toolbar styling follows your theme's design tokens:
- Uses `bg-card` and `border-border` for consistent theming
- Adapts to light/dark mode automatically
- Icons scale at 14px for optimal legibility















