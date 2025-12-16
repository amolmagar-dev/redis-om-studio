# Redis OM Studio - Execution Guide

> **For AI Assistants**: This document provides step-by-step instructions to implement the Redis OM Studio project. Follow the phases in order and log your progress in the `done/` folder.

## Quick Start

```bash
# Navigate to project
cd /home/developer/out\ of\ zone/redis-om-studio

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## 📋 Pre-Execution Checklist

Before starting, ensure you have read and understood:

- [ ] `RULES.md` - Project guidelines and conventions
- [ ] `plan/00-project-overview.md` - Architecture and module overview
- [ ] `plan/01-design-system.md` - Design tokens and component specs

---

## 🔧 Execution Rules

### 1. Follow Project Rules

Always adhere to `RULES.md`:

- Use CSS variables for all colors/spacing
- Create reusable components in separate files
- No hard-coded values
- Follow naming conventions

### 2. Log Completed Work

After completing each task:

1. Create/update a log file in `plan/done/` folder
2. Name format: `XX-module-name.md` (matching the plan file)
3. Include: what was done, files created/modified, any deviations from plan

### 3. Test Before Moving On

- Verify the feature works as expected
- Check for console errors
- Ensure UI matches the design system

### 4. Commit Frequently

Use conventional commits:

- `feat:` - New feature
- `fix:` - Bug fix
- `refactor:` - Code restructure
- `style:` - CSS/styling changes
- `chore:` - Configuration, dependencies

---

## 📁 Logging Format

Create log files in `plan/done/` with this structure:

```markdown
# [Module Name] - Execution Log

## Status: ✅ Complete | 🔄 In Progress | ⏸️ Paused

## Completed Tasks

- [x] Task 1 description
- [x] Task 2 description
- [ ] Task 3 (pending)

## Files Created/Modified

| File                        | Action   | Description              |
| --------------------------- | -------- | ------------------------ |
| `src/components/Button.jsx` | Created  | Primary button component |
| `src/index.css`             | Modified | Added new CSS variables  |

## Deviations from Plan

- None / List any changes made

## Notes

Any additional notes or observations.

## Next Steps

What should be done next in this module.
```

---

## 🚀 Execution Phases

### Phase 1: Foundation & Design System

**Reference**: `plan/01-design-system.md`

**Priority**: HIGH | **Estimated Time**: 4-6 hours

#### Tasks

1. **Update `src/index.css` with complete design tokens**

   ```css
   :root {
     /* Copy all CSS variables from plan/01-design-system.md */
   }
   ```

2. **Create common component structure**

   ```
   src/components/common/
   ├── Button/
   │   ├── Button.jsx
   │   └── Button.css
   ├── Input/
   │   ├── Input.jsx
   │   └── Input.css
   ├── Modal/
   │   ├── Modal.jsx
   │   └── Modal.css
   └── index.js
   ```

3. **Build these components first**:

   - [ ] Button (Primary, Secondary, Ghost, Icon variants)
   - [ ] Input (Text, Password, Search variants)
   - [ ] Modal (reusable wrapper)
   - [ ] Select (custom styled dropdown)
   - [ ] Checkbox (custom styled)
   - [ ] Badge (status badges)

4. **Refactor existing components** to use new design system

**Log to**: `plan/done/01-design-system.md`

---

### Phase 2: SQLite Database Setup

**Reference**: `plan/09-api-backend.md`, `plan/02-connection-management.md`

**Priority**: HIGH | **Estimated Time**: 2-3 hours

#### Tasks

1. **Install SQLite dependency**

   ```bash
   npm install better-sqlite3
   ```

2. **Create server directory structure**

   ```
   server/
   ├── index.js
   ├── database/
   │   └── index.js
   ├── services/
   │   └── databaseService.js
   └── routes/
       └── connections.js
   ```

3. **Implement DatabaseService**

   - Initialize SQLite database
   - Create all tables (connections, schemas, saved_queries, etc.)
   - Implement CRUD methods
   - Use WAL mode for performance

4. **Update `server.js`** to use new structure

**Log to**: `plan/done/02-database-setup.md`

---

### Phase 3: Connection Management (Complete)

**Reference**: `plan/02-connection-management.md`

**Priority**: HIGH | **Estimated Time**: 4-5 hours

#### Tasks

1. **Backend**

   - [ ] Create connection routes (`/api/connections/*`)
   - [ ] Implement ConnectionService
   - [ ] Add password encryption
   - [ ] Test connection endpoint

2. **Frontend**

   - [ ] Create `useConnections` hook
   - [ ] Create `ConnectionContext` provider
   - [ ] Update ConnectionDashboard to use context
   - [ ] Add connection status indicators
   - [ ] Implement persistent storage (SQLite)

3. **Features to implement**
   - [ ] Connections persist across page refresh
   - [ ] Test connection before saving
   - [ ] Edit/Delete connections
   - [ ] Connection groups (optional)

**Log to**: `plan/done/03-connection-management.md`

---

### Phase 4: Schema Designer

**Reference**: `plan/03-schema-designer.md`

**Priority**: HIGH | **Estimated Time**: 6-8 hours

#### Tasks

1. **Create page and routing**

   ```jsx
   // src/App.jsx - Add route
   <Route path="/schema/:connId" element={<SchemaDesigner />} />
   ```

2. **Build components**

   - [ ] SchemaList - List all schemas
   - [ ] SchemaEditor - Edit schema fields
   - [ ] FieldEditor - Modal for field configuration
   - [ ] FieldRow - Single field display
   - [ ] TypeSelector - Field type dropdown
   - [ ] CodePreview - Generated code display

3. **Backend**

   - [ ] Schema CRUD endpoints
   - [ ] Code generation (JS/TS)
   - [ ] Store schemas in SQLite

4. **Features**
   - [ ] Add/Edit/Delete fields
   - [ ] Support all Redis OM field types
   - [ ] Generate JavaScript code
   - [ ] Generate TypeScript code
   - [ ] Copy code to clipboard

**Log to**: `plan/done/04-schema-designer.md`

---

### Phase 5: Entity Browser

**Reference**: `plan/04-entity-browser.md`

**Priority**: HIGH | **Estimated Time**: 6-8 hours

#### Tasks

1. **Create page and routing**

   ```jsx
   <Route path="/browser/:connId" element={<EntityBrowser />} />
   ```

2. **Build components**

   - [ ] EntityBrowser - Main page
   - [ ] TableView - Table display
   - [ ] JsonView - JSON display
   - [ ] CardView - Card grid display
   - [ ] EntityDetail - Side panel
   - [ ] FilterBuilder - Filter conditions
   - [ ] Pagination - Page navigation

3. **Backend**

   - [ ] Entity CRUD endpoints
   - [ ] Pagination support
   - [ ] Filter support
   - [ ] Search support

4. **Features**
   - [ ] Browse entities by schema
   - [ ] Create/Edit/Delete entities
   - [ ] Filter and search
   - [ ] Multiple view modes
   - [ ] Bulk delete

**Log to**: `plan/done/05-entity-browser.md`

---

### Phase 6: Query Builder

**Reference**: `plan/05-query-builder.md`

**Priority**: MEDIUM | **Estimated Time**: 5-6 hours

#### Tasks

1. **Create page and routing**

   ```jsx
   <Route path="/query/:connId" element={<QueryBuilder />} />
   ```

2. **Build components**

   - [ ] QueryBuilder - Main page
   - [ ] ConditionRow - Single condition
   - [ ] ConditionGroup - Nested conditions
   - [ ] OperatorSelect - Operator dropdown
   - [ ] ValueInput - Type-aware input
   - [ ] CodePreview - Generated query code
   - [ ] ResultsPanel - Query results

3. **Features**
   - [ ] Visual query construction
   - [ ] AND/OR logic
   - [ ] Code generation (JS + RediSearch)
   - [ ] Execute query
   - [ ] Save/Load queries

**Log to**: `plan/done/06-query-builder.md`

---

### Phase 7: Index Manager

**Reference**: `plan/06-index-manager.md`

**Priority**: MEDIUM | **Estimated Time**: 4-5 hours

#### Tasks

1. **Create page and routing**

   ```jsx
   <Route path="/indexes/:connId" element={<IndexManager />} />
   ```

2. **Build components**

   - [ ] IndexManager - Main page
   - [ ] IndexList - List all indexes
   - [ ] IndexDetail - Index info
   - [ ] IndexStats - Statistics
   - [ ] CreateIndexModal - Create new index
   - [ ] QueryConsole - Test queries

3. **Backend**
   - [ ] FT.\_LIST endpoint
   - [ ] FT.INFO endpoint
   - [ ] Create/Drop index endpoints

**Log to**: `plan/done/07-index-manager.md`

---

### Phase 8: CLI Workbench

**Reference**: `plan/07-cli-workbench.md`

**Priority**: LOW | **Estimated Time**: 4-5 hours

#### Tasks

1. **Create page and routing**

   ```jsx
   <Route path="/cli/:connId" element={<Workbench />} />
   ```

2. **Build components**

   - [ ] Workbench - Main page
   - [ ] CLIMode - Terminal style
   - [ ] ScriptMode - Multi-line editor
   - [ ] CommandInput - Command input
   - [ ] Autocomplete - Suggestions
   - [ ] CommandResult - Result display
   - [ ] HistoryPanel - Command history

3. **Features**
   - [ ] Execute Redis commands
   - [ ] Command history (stored in SQLite)
   - [ ] Autocomplete commands
   - [ ] Syntax highlighting
   - [ ] Save scripts

**Log to**: `plan/done/08-cli-workbench.md`

---

### Phase 9: Settings & Preferences

**Reference**: `plan/08-settings-preferences.md`

**Priority**: LOW | **Estimated Time**: 3-4 hours

#### Tasks

1. **Create page and routing**

   ```jsx
   <Route path="/settings" element={<Settings />} />
   ```

2. **Build components**

   - [ ] Settings - Main page
   - [ ] GeneralSettings
   - [ ] AppearanceSettings
   - [ ] EditorSettings
   - [ ] ConnectionSettings
   - [ ] SecuritySettings
   - [ ] KeyboardSettings

3. **Features**
   - [ ] Theme switching (dark/light)
   - [ ] Font size adjustment
   - [ ] Default connection settings
   - [ ] Keyboard shortcuts
   - [ ] Export/Import settings

**Log to**: `plan/done/09-settings.md`

---

## 🔄 Navigation Update

After building modules, update the sidebar navigation:

```jsx
// Update src/pages/ConnectionDashboard.jsx or create a Layout component

const navigationItems = [
  { path: "/", icon: Database, label: "Connections" },
  { path: "/browser/:connId", icon: Table, label: "Browser" },
  { path: "/schema/:connId", icon: FileCode, label: "Schemas" },
  { path: "/query/:connId", icon: Search, label: "Queries" },
  { path: "/indexes/:connId", icon: List, label: "Indexes" },
  { path: "/cli/:connId", icon: Terminal, label: "CLI" },
  { path: "/settings", icon: Settings, label: "Settings" },
];
```

---

## ✅ Final Checklist

Before marking the project complete:

- [ ] All modules implemented
- [ ] All plan files have corresponding done logs
- [ ] No console errors
- [ ] Consistent UI across all pages
- [ ] SQLite database working correctly
- [ ] Connections persist across sessions
- [ ] All CRUD operations work
- [ ] README.md updated with new features

---

## 📚 Reference Files

| Plan File                          | Description                |
| ---------------------------------- | -------------------------- |
| `RULES.md`                         | Project guidelines         |
| `plan/00-project-overview.md`      | Architecture overview      |
| `plan/01-design-system.md`         | Design tokens & components |
| `plan/02-connection-management.md` | Connection module spec     |
| `plan/03-schema-designer.md`       | Schema designer spec       |
| `plan/04-entity-browser.md`        | Entity browser spec        |
| `plan/05-query-builder.md`         | Query builder spec         |
| `plan/06-index-manager.md`         | Index manager spec         |
| `plan/07-cli-workbench.md`         | CLI workbench spec         |
| `plan/08-settings-preferences.md`  | Settings spec              |
| `plan/09-api-backend.md`           | Backend architecture       |

---

## 🆘 Troubleshooting

### SQLite Issues

```bash
# If better-sqlite3 fails to install
npm rebuild better-sqlite3
```

### Port Conflicts

```bash
# If port 8000 is in use
# Update server.js to use different port
```

### Redis Connection Issues

- Ensure Redis server is running
- Check host/port configuration
- Verify credentials if using authentication

---

## 📝 Notes for AI Assistants

1. **Always read the relevant plan file** before implementing a module
2. **Follow the design system** - use CSS variables, not hard-coded values
3. **Create reusable components** - avoid duplication
4. **Log your progress** in `plan/done/` after each phase
5. **Test thoroughly** before moving to the next phase
6. **Ask for clarification** if requirements are unclear
7. **Keep components small** and focused on single responsibility
8. **Use existing patterns** from the codebase when adding new features

Good luck! 🚀
