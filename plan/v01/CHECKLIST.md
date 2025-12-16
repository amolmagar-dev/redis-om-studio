# V01 Development Checklist

## Current Status Summary

### ✅ Already Completed (Can Reuse)

- [x] Project setup with Vite + React + Express
- [x] Connection Dashboard with list view
- [x] Add/Edit/Delete connection modals
- [x] Test connection functionality
- [x] SQLite database for persistent storage
- [x] Connection Context (state management)
- [x] Basic design system (CSS variables, common components)
- [x] Toast notifications

### 📋 V01 TODO

---

## Phase 1: Mock UI Layout

**Goal**: Build complete UI with static data first

| Task                            | Status | File(s)                        |
| ------------------------------- | ------ | ------------------------------ |
| Create DatabaseExplorer page    | ✅     | `src/pages/DatabaseExplorer/`  |
| Main 3-panel grid layout        | ✅     | `DatabaseExplorer.jsx`         |
| Header bar (breadcrumb, status) | ✅     | (inline in DatabaseExplorer)   |
| KeysBrowser panel               | ✅     | (inline in DatabaseExplorer)   |
| Key type filter dropdown        | ✅     | (inline in DatabaseExplorer)   |
| Key tree/list view              | ✅     | (inline in DatabaseExplorer)   |
| ContentPanel with tabs          | ✅     | (inline in DatabaseExplorer)   |
| DocumentsTab                    | ✅     | (inline in DatabaseExplorer)   |
| SchemaTab                       | ✅     | (inline in DatabaseExplorer)   |
| IndexesTab                      | ✅     | (inline in DatabaseExplorer)   |
| QueryBar                        | ✅     | (inline in DatabaseExplorer)   |
| ActionBar                       | ✅     | (inline in DatabaseExplorer)   |
| DataView (document list)        | ✅     | (inline in DatabaseExplorer)   |
| DocumentCard                    | ✅     | (inline in DatabaseExplorer)   |
| Pagination                      | ✅     | (inline in DatabaseExplorer)   |
| Footer bar                      | ✅     | (inline in DatabaseExplorer)   |
| Add route `/database/:id`       | ✅     | `src/App.jsx`                  |
| Mock data file                  | ✅     | `src/mock/databaseMockData.js` |

---

## Phase 2: Connect to Redis

**Goal**: Replace mock with real data

| Task                           | Status | File(s)                           |
| ------------------------------ | ------ | --------------------------------- |
| Database alias click handler   | ⬜     | `ConnectionDashboard.jsx`         |
| Redis client service           | ⬜     | `server/services/redisService.js` |
| Keys API endpoint              | ⬜     | `server/routes/redis.js`          |
| Key value API endpoint         | ⬜     | `server/routes/redis.js`          |
| Frontend redis service         | ⬜     | `src/services/redisService.js`    |
| Update KeysBrowser (real data) | ⬜     | `KeysBrowser.jsx`                 |
| Update DataView (real data)    | ⬜     | `DataView.jsx`                    |
| Loading states                 | ⬜     | Various                           |
| Error handling                 | ⬜     | Various                           |

---

## Phase 3: Schema Detection

**Goal**: Auto-detect schema from data

| Task                     | Status | File(s)                            |
| ------------------------ | ------ | ---------------------------------- |
| Schema detection service | ⬜     | `server/services/schemaService.js` |
| Schema API endpoint      | ⬜     | `server/routes/schema.js`          |
| SchemaTab with real data | ⬜     | `ContentPanel/SchemaTab.jsx`       |
| Type detection logic     | ⬜     | `schemaService.js`                 |
| Schema caching           | ⬜     | `schemaService.js`                 |

---

## Phase 4: Basic Query

**Goal**: Read-only query execution

| Task                        | Status | File(s)                            |
| --------------------------- | ------ | ---------------------------------- |
| Query parser service        | ⬜     | `server/services/queryParser.js`   |
| Query executor service      | ⬜     | `server/services/queryExecutor.js` |
| Query API endpoint          | ⬜     | `server/routes/query.js`           |
| useQuery hook               | ⬜     | `src/hooks/useQuery.js`            |
| QueryBar with functionality | ⬜     | `QueryBar.jsx`                     |
| Filter operators support    | ⬜     | `queryExecutor.js`                 |
| Pagination with query       | ⬜     | Various                            |

---

## Quick Start Commands

```bash
# Navigate to project
cd "/home/developer/out of zone/redis-om-studio"

# Install dependencies (if needed)
npm install

# Start development server
npm run dev

# Open in browser
# http://localhost:5173
```

---

## File Structure Target

```
src/
├── App.jsx                    # Add route for DatabaseExplorer
├── pages/
│   ├── ConnectionDashboard/   # Existing
│   └── DatabaseExplorer/      # NEW
│       ├── DatabaseExplorer.jsx
│       └── DatabaseExplorer.css
├── components/
│   ├── common/                # Existing
│   └── database/              # NEW
│       ├── Header/
│       ├── KeysBrowser/
│       ├── ContentPanel/
│       ├── QueryBar/
│       ├── ActionBar/
│       ├── DataView/
│       └── Footer/
├── hooks/
│   ├── useConnections.js      # Existing
│   └── useQuery.js            # NEW
├── services/
│   ├── connectionService.js   # Existing
│   └── redisService.js        # NEW
└── mock/
    └── databaseMockData.js    # NEW

server/
├── services/
│   ├── databaseService.js     # Existing
│   ├── redisService.js        # NEW
│   ├── schemaService.js       # NEW
│   └── queryService.js        # NEW
└── routes/
    ├── connections.js         # Existing
    ├── redis.js               # NEW
    ├── schema.js              # NEW
    └── query.js               # NEW
```

---

## V01 Success Criteria

- [ ] Click on database → opens explorer view
- [ ] Left panel shows keys/collections list
- [ ] Right panel has tabbed interface
- [ ] Documents tab shows data (MongoDB Compass style)
- [ ] Schema tab shows detected field structure
- [ ] Basic filter query works
- [ ] Pagination works
- [ ] Clean, consistent UI matching design system
