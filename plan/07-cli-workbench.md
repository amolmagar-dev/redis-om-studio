# 07 - CLI Workbench Module

## Overview

The CLI Workbench provides a powerful interface for executing raw Redis commands directly against the connected database. It combines the familiarity of a terminal with the convenience of a GUI, featuring command history, auto-completion, syntax highlighting, and command documentation.

## Inspiration

- **RedisInsight CLI**: Integrated terminal with autocomplete
- **RedisInsight Workbench**: Monaco editor with multi-line support
- **MongoDB Compass Shell**: Interactive shell with history

## Features

1. **Single Command Mode**: Execute one command at a time (CLI-style)
2. **Script Mode**: Write and execute multi-line scripts
3. **Command History**: Browse and reuse previous commands
4. **Auto-completion**: Redis command and key suggestions
5. **Syntax Highlighting**: Color-coded command syntax
6. **Command Documentation**: Quick help for commands
7. **Results Formatting**: Pretty-print responses
8. **Export Results**: Copy or save command outputs

## User Stories

1. **As a user**, I want to execute Redis commands directly
2. **As a user**, I want to see command output formatted nicely
3. **As a user**, I want auto-completion for commands and keys
4. **As a user**, I want to browse my command history
5. **As a user**, I want to save frequently used command scripts
6. **As a user**, I want syntax highlighting for better readability
7. **As a user**, I want quick access to command documentation
8. **As a user**, I want to copy command results easily

## UI Components

### 1. CLI Mode (Terminal Style)

```
┌─────────────────────────────────────────────────────────────────┐
│ CLI Workbench                                   [CLI] [Script]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ redis> PING                                                 │ │
│ │ "PONG"                                                      │ │
│ │                                                             │ │
│ │ redis> SET user:1 "John Doe"                               │ │
│ │ OK                                                          │ │
│ │                                                             │ │
│ │ redis> GET user:1                                          │ │
│ │ "John Doe"                                                  │ │
│ │                                                             │ │
│ │ redis> HSET album:1 artist "Pink Floyd" title "The Wall"   │ │
│ │ (integer) 2                                                 │ │
│ │                                                             │ │
│ │ redis> HGETALL album:1                                     │ │
│ │ 1) "artist"                                                 │ │
│ │ 2) "Pink Floyd"                                             │ │
│ │ 3) "title"                                                  │ │
│ │ 4) "The Wall"                                               │ │
│ │                                                             │ │
│ │ redis> █                                                    │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ⏱ Last: 0.3ms  │  📜 History: 127  │  🔗 Connected to local   │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Script Mode (Multi-line Editor)

```
┌─────────────────────────────────────────────────────────────────┐
│ CLI Workbench                                   [CLI] [Script]  │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 1│  -- Setup test data                                      │ │
│ │ 2│  MULTI                                                   │ │
│ │ 3│  SET counter 0                                           │ │
│ │ 4│  INCR counter                                            │ │
│ │ 5│  INCR counter                                            │ │
│ │ 6│  INCR counter                                            │ │
│ │ 7│  EXEC                                                    │ │
│ │ 8│                                                          │ │
│ │ 9│  -- Verify result                                        │ │
│ │10│  GET counter                                             │ │
│ │  │                                                          │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ [▶ Run All] [▶ Run Selected] [💾 Save Script] [📂 Load Script] │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Output                                            [Clear]   │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ > MULTI                                                     │ │
│ │ OK                                                          │ │
│ │ > SET counter 0                                             │ │
│ │ QUEUED                                                      │ │
│ │ > INCR counter (x3)                                         │ │
│ │ QUEUED                                                      │ │
│ │ > EXEC                                                      │ │
│ │ 1) OK                                                       │ │
│ │ 2) (integer) 1                                              │ │
│ │ 3) (integer) 2                                              │ │
│ │ 4) (integer) 3                                              │ │
│ │ > GET counter                                               │ │
│ │ "3"                                                         │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 3. Command Autocomplete

```
┌─────────────────────────────────────────────────────────────────┐
│ redis> HG█                                                      │
│        ┌─────────────────────────────────────────┐              │
│        │ HGET       Get field value from hash   │              │
│        │ HGETALL    Get all fields and values   │              │
│        │ HGETEX     Get field with expiration   │              │
│        └─────────────────────────────────────────┘              │
└─────────────────────────────────────────────────────────────────┘

Key autocomplete:
┌─────────────────────────────────────────────────────────────────┐
│ redis> GET user:█                                               │
│            ┌─────────────────────────────────────┐              │
│            │ user:1                              │              │
│            │ user:2                              │              │
│            │ user:3                              │              │
│            │ user:settings                       │              │
│            └─────────────────────────────────────┘              │
└─────────────────────────────────────────────────────────────────┘
```

### 4. Command Documentation Panel

```
┌─────────────────────────────────────────────────────────────────┐
│ 📚 HSET - Set hash field(s)                              [×]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ HSET key field value [field value ...]                         │
│                                                                 │
│ Set one or more fields in a hash.                              │
│                                                                 │
│ Time complexity: O(N) where N is number of fields              │
│ Since: 2.0.0                                                   │
│                                                                 │
│ Examples:                                                       │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ HSET myhash field1 "Hello"                                  │ │
│ │ HSET myhash field1 "Hello" field2 "World"                   │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Return value: Integer - number of fields added                 │
│                                                                 │
│ Related: HGET, HMSET, HSETNX                                   │
└─────────────────────────────────────────────────────────────────┘
```

### 5. History Panel

```
┌─────────────────────────────────────────────────────────────────┐
│ Command History                             [Search...] [Clear] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 12:45:30  GET user:1                                   [▶]  │ │
│ │ 12:44:22  HSET album:1 artist "Queen"                  [▶]  │ │
│ │ 12:43:15  KEYS album:*                                 [▶]  │ │
│ │ 12:42:01  INFO server                                  [▶]  │ │
│ │ 12:41:30  DBSIZE                                       [▶]  │ │
│ │ 12:40:15  FT.SEARCH album:index "@artist:{Queen}"      [▶]  │ │
│ │ ...                                                         │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Showing 1-20 of 127                    [◀ Prev] [Next ▶]       │
└─────────────────────────────────────────────────────────────────┘
```

### 6. Saved Scripts Panel

```
┌─────────────────────────────────────────────────────────────────┐
│ Saved Scripts                                    [+ New Script] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 📄 Setup Test Data                                     [⋮]  │ │
│ │    5 commands • Last run: 2 hours ago                       │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ 📄 Clean Cache Keys                                    [⋮]  │ │
│ │    3 commands • Last run: 1 day ago                         │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ 📄 Health Check                                        [⋮]  │ │
│ │    8 commands • Last run: 5 minutes ago                     │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Model

### Command Execution

```javascript
const commandExecution = {
  id: string,
  command: string,
  args: string[],
  result: any,
  error: string | null,
  executionTime: number,   // milliseconds
  timestamp: Date,
};
```

### Script Definition

```javascript
const scriptDefinition = {
  id: string,
  name: string,
  description: string,
  commands: string,        // Multi-line script
  lastRunAt: Date,
  createdAt: Date,
  updatedAt: Date,
  tags: string[],
};
```

### Command Documentation

```javascript
const commandDoc = {
  name: string,
  summary: string,
  syntax: string,
  arguments: [
    { name: string, type: string, optional: boolean, description: string }
  ],
  complexity: string,
  since: string,
  examples: string[],
  returnValue: string,
  relatedCommands: string[],
};
```

## Component Structure

```
src/
├── pages/
│   └── Workbench/
│       ├── Workbench.jsx           # Main page
│       ├── Workbench.css
│       ├── CLIMode.jsx             # Terminal-style interface
│       ├── ScriptMode.jsx          # Multi-line editor
│       └── OutputPanel.jsx         # Results display
├── components/
│   └── workbench/
│       ├── CommandInput/
│       │   ├── CommandInput.jsx
│       │   └── CommandInput.css
│       ├── Autocomplete/
│       │   ├── Autocomplete.jsx
│       │   └── Autocomplete.css
│       ├── CommandResult/
│       │   ├── CommandResult.jsx
│       │   └── CommandResult.css
│       ├── CommandDocs/
│       │   ├── CommandDocs.jsx
│       │   └── CommandDocs.css
│       ├── HistoryPanel/
│       │   ├── HistoryPanel.jsx
│       │   └── HistoryPanel.css
│       └── ScriptManager/
│           ├── ScriptManager.jsx
│           └── ScriptManager.css
├── hooks/
│   ├── useCommandHistory.js
│   └── useSavedScripts.js
├── services/
│   └── commandService.js
└── data/
    └── redisCommands.js           # Command documentation
```

## API Endpoints

```javascript
// Execute single command
POST /api/connections/:connId/execute
Body: { command: string, args: string[] }
Response: {
  success: boolean,
  result: any,
  error: string | null,
  executionTime: number
}

// Execute script (multiple commands)
POST /api/connections/:connId/execute-script
Body: { script: string }
Response: {
  success: boolean,
  results: CommandExecution[],
  totalTime: number
}

// Get command history
GET /api/connections/:connId/command-history
Query: { page, limit, search }
Response: { success: boolean, data: CommandExecution[], total: number }

// Clear command history
DELETE /api/connections/:connId/command-history
Response: { success: boolean }

// Save script
POST /api/connections/:connId/scripts
Body: ScriptDefinition
Response: { success: boolean, data: ScriptDefinition }

// Get saved scripts
GET /api/connections/:connId/scripts
Response: { success: boolean, data: ScriptDefinition[] }

// Delete script
DELETE /api/connections/:connId/scripts/:scriptId
Response: { success: boolean }

// Get key suggestions (for autocomplete)
GET /api/connections/:connId/keys/suggest
Query: { pattern: string, limit: number }
Response: { success: boolean, data: string[] }
```

## Autocomplete Implementation

### Command Autocomplete

```javascript
// Complete list of Redis commands with metadata
const redisCommands = [
  { name: "GET", category: "string", syntax: "GET key", args: 1 },
  { name: "SET", category: "string", syntax: "SET key value [EX seconds]", args: "2+" },
  { name: "HGET", category: "hash", syntax: "HGET key field", args: 2 },
  { name: "HSET", category: "hash", syntax: "HSET key field value [...]", args: "3+" },
  { name: "HGETALL", category: "hash", syntax: "HGETALL key", args: 1 },
  // ... all Redis commands
];

function getCommandSuggestions(input) {
  const upperInput = input.toUpperCase();
  return redisCommands.filter((cmd) => cmd.name.startsWith(upperInput)).slice(0, 10);
}
```

### Key Autocomplete

```javascript
async function getKeySuggestions(connectionId, pattern) {
  // Use SCAN with pattern match (safer than KEYS)
  const response = await fetch(`/api/connections/${connectionId}/keys/suggest?pattern=${pattern}*&limit=10`);
  return response.json();
}
```

## Syntax Highlighting

### Token Types

```javascript
const tokenTypes = {
  COMMAND: { color: "var(--syntax-keyword)" }, // Redis commands
  STRING: { color: "var(--syntax-string)" }, // Quoted strings
  NUMBER: { color: "var(--syntax-number)" }, // Integers
  KEY: { color: "var(--syntax-variable)" }, // Key names
  OPTION: { color: "var(--syntax-option)" }, // EX, NX, XX, etc.
  COMMENT: { color: "var(--syntax-comment)" }, // -- comments
};
```

### CSS Variables for Syntax

```css
:root {
  --syntax-keyword: #ff79c6; /* Commands */
  --syntax-string: #f1fa8c; /* Strings */
  --syntax-number: #bd93f9; /* Numbers */
  --syntax-variable: #50fa7b; /* Keys */
  --syntax-option: #8be9fd; /* Options */
  --syntax-comment: #6272a4; /* Comments */
}
```

## Result Formatting

### Response Types

```javascript
function formatResult(result) {
  if (result === null) return "(nil)";
  if (typeof result === "string") return `"${result}"`;
  if (typeof result === "number") return `(integer) ${result}`;
  if (Array.isArray(result)) {
    return result.map((item, i) => `${i + 1}) ${formatResult(item)}`).join("\n");
  }
  if (typeof result === "object") {
    return JSON.stringify(result, null, 2);
  }
  return String(result);
}
```

## Keyboard Shortcuts

| Shortcut     | Action                       |
| ------------ | ---------------------------- |
| `Enter`      | Execute command (CLI mode)   |
| `Ctrl+Enter` | Execute script (Script mode) |
| `↑` / `↓`    | Navigate history             |
| `Tab`        | Autocomplete                 |
| `Ctrl+L`     | Clear screen                 |
| `Ctrl+S`     | Save script                  |
| `Ctrl+O`     | Open script                  |
| `Escape`     | Close autocomplete           |
| `Ctrl+Space` | Force autocomplete           |
| `F1`         | Show command help            |

## Implementation Tasks

### Phase 1: CLI Mode

- [ ] Create Workbench page with routing
- [ ] Build CommandInput component
- [ ] Execute single command API
- [ ] CommandResult component
- [ ] Basic result formatting

### Phase 2: History

- [ ] Command history storage
- [ ] History navigation (↑/↓)
- [ ] HistoryPanel component
- [ ] Search history
- [ ] Clear history

### Phase 3: Autocomplete

- [ ] Command autocomplete
- [ ] Key autocomplete
- [ ] Autocomplete dropdown UI
- [ ] Keyboard navigation

### Phase 4: Script Mode

- [ ] ScriptMode component with editor
- [ ] Multi-line command execution
- [ ] OutputPanel component
- [ ] Run All / Run Selected

### Phase 5: Script Management

- [ ] Save script functionality
- [ ] Load saved scripts
- [ ] ScriptManager component
- [ ] Delete scripts

### Phase 6: Syntax Highlighting

- [ ] Tokenizer for Redis syntax
- [ ] Apply syntax colors
- [ ] Line numbers
- [ ] Error highlighting

### Phase 7: Command Documentation

- [ ] Import Redis command docs
- [ ] CommandDocs panel
- [ ] Quick help on hover
- [ ] Link to redis.io docs

### Phase 8: Polish

- [ ] Keyboard shortcuts
- [ ] Copy results
- [ ] Export results
- [ ] Theme support

## Error Handling

| Scenario        | User Message                       | Action                   |
| --------------- | ---------------------------------- | ------------------------ |
| Invalid command | "ERR unknown command 'XXX'"        | Suggest similar commands |
| Wrong arguments | "ERR wrong number of arguments"    | Show syntax help         |
| Connection lost | "Connection lost. Reconnecting..." | Auto-reconnect           |
| Timeout         | "Command timed out after 30s"      | Offer to cancel          |
| Auth required   | "NOAUTH Authentication required"   | Prompt for password      |

## Testing Checklist

- [ ] Execute single command
- [ ] View formatted result
- [ ] Navigate history with arrows
- [ ] Autocomplete commands
- [ ] Autocomplete keys
- [ ] Switch to script mode
- [ ] Execute multi-line script
- [ ] Save script
- [ ] Load saved script
- [ ] Delete script
- [ ] View command documentation
- [ ] Copy results
- [ ] Clear screen
- [ ] Search history
