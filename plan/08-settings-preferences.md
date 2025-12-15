# 08 - Settings & Preferences Module

## Overview

The Settings & Preferences module provides a centralized location for configuring Redis OM Studio's behavior, appearance, and default values. This ensures users can customize their experience while maintaining consistency across sessions.

## Categories

1. **General**: Application behavior and defaults
2. **Appearance**: Theme, fonts, and visual settings
3. **Editor**: Code editor and workbench settings
4. **Connections**: Default connection settings
5. **Security**: Password storage, timeout settings
6. **Advanced**: Performance, developer options

## User Stories

1. **As a user**, I want to change the application theme
2. **As a user**, I want to configure default connection settings
3. **As a user**, I want to set my preferred editor font and size
4. **As a user**, I want to configure auto-save behavior
5. **As a user**, I want to set session timeout duration
6. **As a user**, I want to export/import my settings
7. **As a user**, I want to reset settings to defaults
8. **As a user**, I want to configure keyboard shortcuts

## UI Components

### 1. Settings Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│ Settings                                                        │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────┐ ┌─────────────────────────────────────────────┐ │
│ │             │ │                                             │ │
│ │ ○ General   │ │  General Settings                          │ │
│ │ ○ Appearance│ │                                             │ │
│ │ ○ Editor    │ │  Language                                   │ │
│ │ ○ Connection│ │  ┌─────────────────────────────────────┐    │ │
│ │ ○ Security  │ │  │ English (US)                    ▼  │    │ │
│ │ ○ Keyboard  │ │  └─────────────────────────────────────┘    │ │
│ │ ○ Advanced  │ │                                             │ │
│ │             │ │  Startup Page                               │ │
│ │             │ │  ┌─────────────────────────────────────┐    │ │
│ │             │ │  │ Connection Dashboard              ▼  │    │ │
│ │             │ │  └─────────────────────────────────────┘    │ │
│ │             │ │                                             │ │
│ │             │ │  ☑ Show welcome screen on startup          │ │
│ │             │ │  ☑ Check for updates automatically         │ │
│ │             │ │  ☑ Send anonymous usage statistics         │ │
│ │             │ │                                             │ │
│ │             │ │                                             │ │
│ └─────────────┘ └─────────────────────────────────────────────┘ │
│                                                                 │
│ [Export Settings]  [Import Settings]  [Reset to Defaults]       │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Appearance Settings

```
┌─────────────────────────────────────────────────────────────────┐
│ Appearance Settings                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Theme                                                           │
│ ┌───────────────────────────────────────────────────────────┐  │
│ │ ┌─────────┐  ┌─────────┐  ┌─────────┐                    │  │
│ │ │ ████████│  │ ░░░░░░░░│  │ ████░░░░│    ○ Dark (Default)│  │
│ │ │ ████████│  │ ░░░░░░░░│  │ ████░░░░│    ○ Light         │  │
│ │ │ ████████│  │ ░░░░░░░░│  │ ████░░░░│    ○ System        │  │
│ │ └─────────┘  └─────────┘  └─────────┘                    │  │
│ │    Dark         Light       System                        │  │
│ └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│ Accent Color                                                    │
│ ┌───────────────────────────────────────────────────────────┐  │
│ │ [🔴] [🟠] [🟡] [🟢] [🔵] [🟣]                             │  │
│ └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│ UI Scale                                                        │
│ ┌───────────────────────────────────────────────────────────┐  │
│ │ 80%  ──●─────────────────────────────────────────  150%   │  │
│ └───────────────────────────────────────────────────────────┘  │
│ Current: 100%                                                   │
│                                                                 │
│ Sidebar                                                         │
│ ☑ Show sidebar labels                                          │
│ ☑ Collapse sidebar on start                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3. Editor Settings

```
┌─────────────────────────────────────────────────────────────────┐
│ Editor Settings                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Font Family                                                     │
│ ┌─────────────────────────────────────────────────────────┐    │
│ │ JetBrains Mono                                       ▼  │    │
│ └─────────────────────────────────────────────────────────┘    │
│                                                                 │
│ Font Size                                                       │
│ ┌───────────────────────────────────────────────────────────┐  │
│ │ 10px ──────●──────────────────────────────────────  20px  │  │
│ └───────────────────────────────────────────────────────────┘  │
│ Current: 14px                                                   │
│                                                                 │
│ Tab Size                                                        │
│ ○ 2 spaces  ● 4 spaces  ○ Tab character                        │
│                                                                 │
│ Code Features                                                   │
│ ☑ Line numbers                                                 │
│ ☑ Word wrap                                                    │
│ ☑ Bracket matching                                             │
│ ☑ Auto-close brackets                                          │
│ ☑ Auto-complete                                                │
│ ☑ Syntax highlighting                                          │
│                                                                 │
│ Minimap                                                         │
│ ☐ Show minimap                                                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4. Connection Settings

```
┌─────────────────────────────────────────────────────────────────┐
│ Connection Settings                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Default Connection                                              │
│                                                                 │
│ Default Host                         Default Port               │
│ ┌────────────────────────────┐      ┌────────────────────┐     │
│ │ 127.0.0.1                  │      │ 6379               │     │
│ └────────────────────────────┘      └────────────────────┘     │
│                                                                 │
│ Default Database Index                                          │
│ ┌────────────────────────────────────────────────────────┐     │
│ │ 0                                                      │     │
│ └────────────────────────────────────────────────────────┘     │
│                                                                 │
│ Connection Behavior                                             │
│ ☑ Auto-connect to last used database on startup                │
│ ☑ Test connection before saving                                │
│ ☑ Show connection status in status bar                         │
│                                                                 │
│ Timeouts                                                        │
│                                                                 │
│ Connection Timeout (seconds)                                    │
│ ┌────────────────────────────────────────────────────────┐     │
│ │ 5                                                      │     │
│ └────────────────────────────────────────────────────────┘     │
│                                                                 │
│ Command Timeout (seconds)                                       │
│ ┌────────────────────────────────────────────────────────┐     │
│ │ 30                                                     │     │
│ └────────────────────────────────────────────────────────┘     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 5. Security Settings

```
┌─────────────────────────────────────────────────────────────────┐
│ Security Settings                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Password Storage                                                │
│ ○ Store passwords securely (encrypted)                         │
│ ● Prompt for password on connect                               │
│ ○ Never save passwords                                         │
│                                                                 │
│ Session Security                                                │
│                                                                 │
│ Session Timeout (minutes)                                       │
│ ┌────────────────────────────────────────────────────────┐     │
│ │ 30                                                     │     │
│ └────────────────────────────────────────────────────────┘     │
│ Set to 0 to disable timeout                                    │
│                                                                 │
│ ☑ Auto-disconnect on idle                                      │
│ ☑ Clear clipboard on exit                                      │
│                                                                 │
│ TLS/SSL Defaults                                                │
│ ☐ Require TLS for all connections                              │
│ ☐ Verify server certificate                                    │
│                                                                 │
│ Dangerous Operations                                            │
│ ☑ Confirm before deleting entities                             │
│ ☑ Confirm before dropping indexes                              │
│ ☑ Warn on FLUSHDB/FLUSHALL commands                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6. Keyboard Shortcuts

```
┌─────────────────────────────────────────────────────────────────┐
│ Keyboard Shortcuts                            [Reset Defaults]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Search: [                                                    ]  │
│                                                                 │
│ General                                                         │
│ ┌────────────────────────────────────────────────────────────┐ │
│ │ New Connection        │ Ctrl + N           │ [Edit]        │ │
│ │ Open Settings         │ Ctrl + ,           │ [Edit]        │ │
│ │ Close Tab             │ Ctrl + W           │ [Edit]        │ │
│ │ Toggle Sidebar        │ Ctrl + B           │ [Edit]        │ │
│ │ Quick Search          │ Ctrl + P           │ [Edit]        │ │
│ └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Editor                                                          │
│ ┌────────────────────────────────────────────────────────────┐ │
│ │ Execute Command       │ Enter              │ [Edit]        │ │
│ │ Execute Script        │ Ctrl + Enter       │ [Edit]        │ │
│ │ Clear Console         │ Ctrl + L           │ [Edit]        │ │
│ │ Previous Command      │ ↑                  │ [Edit]        │ │
│ │ Next Command          │ ↓                  │ [Edit]        │ │
│ └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Browser                                                         │
│ ┌────────────────────────────────────────────────────────────┐ │
│ │ New Entity            │ Ctrl + Shift + N   │ [Edit]        │ │
│ │ Delete Selected       │ Delete             │ [Edit]        │ │
│ │ Refresh               │ F5                 │ [Edit]        │ │
│ │ Search                │ Ctrl + F           │ [Edit]        │ │
│ └────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7. Advanced Settings

```
┌─────────────────────────────────────────────────────────────────┐
│ Advanced Settings                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Performance                                                     │
│                                                                 │
│ Maximum Results per Page                                        │
│ ┌────────────────────────────────────────────────────────┐     │
│ │ 100                                                    │     │
│ └────────────────────────────────────────────────────────┘     │
│                                                                 │
│ Key Scan Count (SCAN batch size)                               │
│ ┌────────────────────────────────────────────────────────┐     │
│ │ 1000                                                   │     │
│ └────────────────────────────────────────────────────────┘     │
│                                                                 │
│ ☑ Enable virtual scrolling for large lists                    │
│ ☐ Disable animations (improves performance)                    │
│                                                                 │
│ Developer Options                                               │
│ ☐ Enable debug logging                                         │
│ ☐ Show raw Redis responses                                     │
│ ☐ Display execution time for all operations                    │
│                                                                 │
│ Data Storage                                                    │
│ Settings location: ~/.redis-om-studio/                         │
│ [Open Settings Folder]  [Clear All Data]                       │
│                                                                 │
│ Logs                                                            │
│ [View Logs]  [Clear Logs]  [Export Logs]                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Model

### Settings Object

```javascript
const settings = {
  general: {
    language: 'en-US',
    startupPage: 'connections',    // connections | lastUsed | specific
    showWelcome: true,
    checkUpdates: true,
    analytics: true,
  },
  
  appearance: {
    theme: 'dark',                 // dark | light | system
    accentColor: '#dc382d',        // Brand red default
    uiScale: 100,                  // 80 - 150
    showSidebarLabels: true,
    collapseSidebar: false,
  },
  
  editor: {
    fontFamily: 'JetBrains Mono',
    fontSize: 14,
    tabSize: 2,                    // 2 | 4 | tab
    lineNumbers: true,
    wordWrap: true,
    bracketMatching: true,
    autoCloseBrackets: true,
    autoComplete: true,
    syntaxHighlighting: true,
    showMinimap: false,
  },
  
  connection: {
    defaultHost: '127.0.0.1',
    defaultPort: 6379,
    defaultDatabase: 0,
    autoConnect: true,
    testBeforeSave: true,
    showStatus: true,
    connectionTimeout: 5,          // seconds
    commandTimeout: 30,            // seconds
  },
  
  security: {
    passwordStorage: 'prompt',     // encrypted | prompt | never
    sessionTimeout: 30,            // minutes, 0 = disabled
    autoDisconnect: true,
    clearClipboard: true,
    requireTLS: false,
    verifyCerts: true,
    confirmDelete: true,
    confirmDropIndex: true,
    warnFlush: true,
  },
  
  keyboard: {
    // Map of action: shortcut
    'newConnection': 'Ctrl+N',
    'openSettings': 'Ctrl+,',
    'executeCommand': 'Enter',
    'executeScript': 'Ctrl+Enter',
    // ... more shortcuts
  },
  
  advanced: {
    maxResultsPerPage: 100,
    scanCount: 1000,
    virtualScrolling: true,
    disableAnimations: false,
    debugLogging: false,
    showRawResponses: false,
    showExecutionTime: false,
  },
};
```

## Component Structure

```
src/
├── pages/
│   └── Settings/
│       ├── Settings.jsx             # Main settings page
│       ├── Settings.css
│       ├── GeneralSettings.jsx
│       ├── AppearanceSettings.jsx
│       ├── EditorSettings.jsx
│       ├── ConnectionSettings.jsx
│       ├── SecuritySettings.jsx
│       ├── KeyboardSettings.jsx
│       └── AdvancedSettings.jsx
├── components/
│   └── settings/
│       ├── SettingSection/
│       │   ├── SettingSection.jsx
│       │   └── SettingSection.css
│       ├── SettingRow/
│       │   ├── SettingRow.jsx
│       │   └── SettingRow.css
│       ├── ThemeSelector/
│       │   ├── ThemeSelector.jsx
│       │   └── ThemeSelector.css
│       ├── ShortcutEditor/
│       │   ├── ShortcutEditor.jsx
│       │   └── ShortcutEditor.css
│       └── ColorPicker/
│           ├── ColorPicker.jsx
│           └── ColorPicker.css
├── hooks/
│   └── useSettings.js
├── context/
│   └── SettingsContext.jsx
└── services/
    └── settingsService.js
```

## Storage

### SQLite Database

All settings are stored in the SQLite database alongside connections and other app data:

```javascript
// Settings stored in SQLite settings table (key-value)
// Database location: ~/.redis-om-studio/redis-om-studio.db

// Schema:
// CREATE TABLE settings (
//   key TEXT PRIMARY KEY,
//   value TEXT NOT NULL,  -- JSON serialized
//   updated_at TEXT DEFAULT CURRENT_TIMESTAMP
// );

import { databaseService } from '../services/databaseService.js';

function saveSettings(settings) {
  for (const [key, value] of Object.entries(settings)) {
    databaseService.setSetting(key, value);
  }
}

function loadSettings() {
  return databaseService.getAllSettings() || getDefaultSettings();
}

function getSetting(key) {
  return databaseService.getSetting(key);
}
```

### Benefits of SQLite Storage

- **Atomic Updates**: Individual settings can be updated without rewriting entire file
- **Consistency**: Same storage mechanism as connections and schemas
- **Backup-Friendly**: Single database file to backup
- **Query Capability**: Can query settings with SQL if needed

## API Endpoints

```javascript
// Get settings (if server-side storage)
GET /api/settings
Response: { success: boolean, data: Settings }

// Update settings
PUT /api/settings
Body: Partial<Settings>
Response: { success: boolean, data: Settings }

// Reset settings
POST /api/settings/reset
Response: { success: boolean, data: Settings }

// Export settings
GET /api/settings/export
Response: File download (settings.json)

// Import settings
POST /api/settings/import
Body: FormData (file)
Response: { success: boolean, data: Settings }
```

## Implementation Tasks

### Phase 1: Settings Infrastructure
- [ ] Create SettingsContext provider
- [ ] Implement useSettings hook
- [ ] localStorage persistence
- [ ] Default settings definition
- [ ] Settings validation

### Phase 2: Settings Page UI
- [ ] Create Settings page with routing
- [ ] Navigation sidebar
- [ ] SettingSection component
- [ ] SettingRow component

### Phase 3: Individual Settings Sections
- [ ] General settings panel
- [ ] Appearance settings panel
- [ ] Editor settings panel
- [ ] Connection settings panel
- [ ] Security settings panel

### Phase 4: Theme System
- [ ] ThemeSelector component
- [ ] Dark/Light/System detection
- [ ] CSS variable switching
- [ ] Accent color customization

### Phase 5: Keyboard Shortcuts
- [ ] KeyboardSettings panel
- [ ] ShortcutEditor component
- [ ] Conflict detection
- [ ] Global shortcut handler

### Phase 6: Import/Export
- [ ] Export settings to JSON
- [ ] Import settings from JSON
- [ ] Reset to defaults
- [ ] Migration for version changes

### Phase 7: Advanced Features
- [ ] Advanced settings panel
- [ ] Debug logging toggle
- [ ] Performance settings
- [ ] Clear data option

## Error Handling

| Scenario | User Message | Action |
|----------|--------------|--------|
| Invalid setting value | "Invalid value for {setting}" | Show validation error |
| Import failed | "Failed to import settings file" | Show error details |
| Shortcut conflict | "Shortcut already in use by {action}" | Highlight conflict |
| Storage full | "Unable to save settings" | Suggest clearing data |

## Testing Checklist

- [ ] Change theme (dark/light/system)
- [ ] Change accent color
- [ ] Adjust UI scale
- [ ] Change editor font
- [ ] Change editor font size
- [ ] Toggle editor features
- [ ] Set default connection values
- [ ] Configure timeouts
- [ ] Set password storage preference
- [ ] Configure session timeout
- [ ] Edit keyboard shortcuts
- [ ] Detect shortcut conflicts
- [ ] Export settings
- [ ] Import settings
- [ ] Reset to defaults
- [ ] Settings persist after refresh

