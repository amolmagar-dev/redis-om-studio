# Version 1 (V01) - Mock UI First Approach

## Overview

Version 1 focuses on building the complete UI first as mock/static components, then connecting functionality. This approach allows for rapid UI iteration and clear visualization before adding complexity.

## Design Reference

**Layout**: MongoDB Compass style with 3-panel layout

- **Left Sidebar**: Icon navigation (Database, Cloud, Settings)
- **Left Panel**: Keys/Collections browser with tree view
- **Right Panel**: Tabbed interface (Documents, Aggregations, Schema, Indexes, Validation)

## End Goals for V01

1. ✅ User can see existing Redis schemas
2. ✅ User can execute basic SELECT/read-only queries
3. ✅ MongoDB Compass-like intuitive interface

---

## What's Already Complete

| Component                 | Status  | Notes                            |
| ------------------------- | ------- | -------------------------------- |
| Connection Dashboard      | ✅ Done | List view with add/edit/delete   |
| Connection Modal          | ✅ Done | Add new connections              |
| Edit Connection Modal     | ✅ Done | Modify existing                  |
| Connection Settings Modal | ✅ Done | Advanced settings                |
| Toast Notifications       | ✅ Done | Success/Error feedback           |
| Design System (Basic)     | ✅ Done | CSS variables, common components |
| SQLite Backend            | ✅ Done | Connections persist              |
| Connection Context        | ✅ Done | State management                 |

---

## V01 Development Phases

### Phase 1: Mock UI Layout (No Functionality)

Build static UI components with mock data only.

#### 1.1 Database Explorer Page

- Create `DatabaseExplorer.jsx` - main workspace after connection
- MongoDB Compass-style 3-panel layout
- Route: `/database/:connectionId`

#### 1.2 Left Panel - Keys Browser

- `KeysBrowser.jsx` - Tree view of Redis keys
- Filter by key type (All, Hash, String, List, Set, etc.)
- Search/filter keys by pattern
- Key count display
- Mock data for testing

#### 1.3 Right Panel - Tabbed Content

Tabs:

1. **Documents** (default) - Show key data
2. **Schema** - Show detected schema structure
3. **Indexes** - List indexes (future)

#### 1.4 Query Section

- Query input box with placeholder
- "Find", "Reset", "Explain" buttons (non-functional)
- Add Data, Export, Update, Delete buttons

#### 1.5 Data View Section

- List view of documents/keys
- JSON-style document display
- Pagination controls (1-8 of 8 style)
- View toggle (List/JSON/Table)

---

### Phase 2: Connect to Redis

Make the connection actually work.

#### 2.1 Update Connection Click Handler

- Click on database alias → connect to Redis
- Show loading state during connection
- Navigate to `/database/:id` on success

#### 2.2 Fetch Keys

- Get all keys from Redis
- Group by prefix/pattern
- Display in left panel tree

#### 2.3 Fetch Key Data

- Click on key → fetch data
- Display in Documents tab
- Handle different data types (Hash, String, List, etc.)

---

### Phase 3: Schema Detection

Auto-detect schema from existing data.

#### 3.1 Analyze Key Patterns

- Group keys by prefix
- Detect common patterns (e.g., `user:*`, `product:*`)

#### 3.2 Detect Field Types

- Analyze Hash fields
- Infer types (string, number, boolean, date, array)
- Build schema representation

#### 3.3 Display Schema

- Show in Schema tab
- Tree/table view of fields
- Type indicators

---

### Phase 4: Basic Query (SELECT Only)

Read-only query execution.

#### 4.1 Simple Query Builder

- Select key pattern
- Basic filter conditions
- Execute and display results

#### 4.2 Query Results

- Display matching keys/documents
- Pagination
- Export results (JSON)

---

## File Structure for V01

```
src/
├── pages/
│   ├── ConnectionDashboard.jsx    # Existing - keep
│   └── DatabaseExplorer/
│       ├── DatabaseExplorer.jsx   # Main layout
│       └── DatabaseExplorer.css
├── components/
│   ├── database/
│   │   ├── KeysBrowser/
│   │   │   ├── KeysBrowser.jsx
│   │   │   ├── KeysBrowser.css
│   │   │   ├── KeyTree.jsx
│   │   │   └── KeyTypeFilter.jsx
│   │   ├── ContentPanel/
│   │   │   ├── ContentPanel.jsx
│   │   │   ├── ContentPanel.css
│   │   │   ├── DocumentsTab.jsx
│   │   │   ├── SchemaTab.jsx
│   │   │   └── IndexesTab.jsx
│   │   ├── QueryBar/
│   │   │   ├── QueryBar.jsx
│   │   │   └── QueryBar.css
│   │   ├── DataView/
│   │   │   ├── DataView.jsx
│   │   │   ├── DataView.css
│   │   │   ├── DocumentCard.jsx
│   │   │   └── Pagination.jsx
│   │   └── ActionBar/
│   │       ├── ActionBar.jsx
│   │       └── ActionBar.css
```

---

## Mock Data for UI Development

```javascript
// Example mock data for KeysBrowser
const mockKeys = [
  { name: "advisoryCauseRuleBlockMapping", type: "hash", count: 1 },
  { name: "bull", type: "hash", count: 68 },
  { name: "causes", type: "hash", count: 1 },
  { name: "categories", type: "hash", count: 8 },
  { name: "derivedParameters", type: "hash", count: 1 },
  { name: "failureAdvisories", type: "hash", count: 1 },
  { name: "Users", type: "hash", count: 208 },
  { name: "vessel", type: "hash", count: 33 },
];

// Example mock document
const mockDocument = {
  _id: "ObjectId('661f9062c3966d023d3b5618')",
  categoryName: "HSSE",
  isDeleted: false,
  isSyncedBy: ["ObjectId('...')"],
  createdAt: "2024-04-17T09:03:30.337+00:00",
  updatedAt: "2025-01-15T05:49:00.936+00:00",
};
```

---

## Navigation Flow

```
Connection Dashboard (/)
    │
    └── Click on "Test Redis df" (database alias)
            │
            └── Database Explorer (/database/:connectionId)
                    │
                    ├── Left Panel: Keys Browser
                    │       └── Click on "categories"
                    │
                    └── Right Panel: Content View
                            ├── Documents Tab (default)
                            ├── Schema Tab
                            └── Indexes Tab
```

---

## Development Order

1. **Day 1**: Phase 1 - Mock UI (DatabaseExplorer, KeysBrowser, ContentPanel)
2. **Day 2**: Phase 1 continued - DataView, QueryBar, styling
3. **Day 3**: Phase 2 - Redis connection, fetch keys
4. **Day 4**: Phase 3 - Schema detection
5. **Day 5**: Phase 4 - Basic query execution

---

## Success Criteria for V01

- [ ] Clicking database alias navigates to explorer view
- [ ] Left panel shows list of keys (mock → real)
- [ ] Right panel shows tabbed content
- [ ] Documents tab shows data in MongoDB Compass style
- [ ] Schema tab shows detected schema structure
- [ ] Basic query input works (SELECT/read only)
- [ ] Responsive layout matches MongoDB Compass aesthetic

---

## Notes

- Start with **mock UI only** - no API calls
- Use CSS variables from existing design system
- Follow existing component patterns
- Keep functionality simple for V01
- Future versions will add write operations, advanced queries
