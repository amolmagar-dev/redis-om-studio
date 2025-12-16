# Phase 1: Mock UI Layout

## Objective

Build the complete UI with static/mock data before adding any functionality. This ensures the design is solid before complexity is added.

---

## Components to Build

### 1. DatabaseExplorer Page (Main Layout)

**File**: `src/pages/DatabaseExplorer/DatabaseExplorer.jsx`

**Layout Structure**:

```
┌──────────────────────────────────────────────────────────────────────┐
│ [Sidebar Icons]                                                       │
│ ┌────┬───────────────────────────────────────────────────────────────┤
│ │    │ Databases / local redis ▼  db0  (i)              📊 0.25%    │
│ │ 📦 ├───────────────────────────────────────────────────────────────┤
│ │ ☁️  │ 🔄 🔲 | All Key Types ▼ | Filter by Key Name or Pattern      │
│ │    ├──────────┬────────────────────────────────────────────────────┤
│ │    │          │ [My Queries] [categories] [+]                      │
│ │----│ Keys     │──────────────────────────────────────────────────────│
│ │ 🔔 │ Browser  │ fo-shore > categories                              │
│ │ ❓ │          │ [Documents 8] [Aggregations] [Schema] [Indexes 1]  │
│ │ ⚙️  │          ├────────────────────────────────────────────────────│
│ │ 🐙 │ Results: │ [Filter: {}]      [Generate query] [Explain] [Find]│
│ │    │ 326      │──────────────────────────────────────────────────────│
│ │    │          │ [+ ADD DATA ▼] [EXPORT ▼] [UPDATE] [DELETE] 1-8of8 │
│ │    │ > advis..│──────────────────────────────────────────────────────│
│ │    │ > bull   │ ▶ _id: ObjectId('...')                             │
│ │    │ > causes │   categoryName: "HSSE"                             │
│ │    │ > categ..│   isDeleted: false                                 │
│ │    │ > deriv..│   isSyncedBy: Array(1)                             │
│ │    │ > Users  │   createdAt: 2024-04-17...                         │
│ │    │ > vessel │   updatedAt: 2025-01-15...                         │
│ │    │          │──────────────────────────────────────────────────────│
│ │    │          │ ▶ _id: ObjectId('...')                             │
│ │    │          │   categoryName: "Certificates"                     │
│ └────┴──────────┴────────────────────────────────────────────────────┘
             │ CLI │ Command Helper │ Profiler │
             └─────────────────────────────────┘
```

**CSS Grid Areas**:

```css
.database-explorer {
  display: grid;
  grid-template-columns: 56px 280px 1fr;
  grid-template-rows: 48px 1fr 36px;
  grid-template-areas:
    "sidebar header header"
    "sidebar keys-panel content"
    "sidebar footer footer";
  height: 100vh;
}
```

---

### 2. Header Bar

**File**: `src/components/database/Header/Header.jsx`

**Elements**:

- Breadcrumb: `Databases / local redis ▼ / db0 / (i)`
- Memory indicator: `📊 0.25%`

---

### 3. Keys Browser Panel

**File**: `src/components/database/KeysBrowser/KeysBrowser.jsx`

**Elements**:

- Toolbar:
  - Refresh button
  - Key scan button
  - Type filter dropdown: "All Key Types"
  - Search input: "Filter by Key Name or Pattern"
- Results summary:

  - `Results: 326. Scanned 326 / 326`
  - Last refresh: `5 min` with refresh icon
  - Columns toggle

- Key list:
  - Tree view with expand/collapse
  - Icon per type (📁 for namespace, 📄 for key)
  - Key name
  - Percentage bar (optional)
  - Count

**Mock Data**:

```javascript
const mockKeyGroups = [
  {
    name: "advisoryCauseRuleBlockMapping",
    type: "hash",
    count: 1,
    percentage: "<1%",
  },
  { name: "bull", type: "hash", count: 68, percentage: "21%" },
  { name: "causes", type: "hash", count: 1, percentage: "<1%" },
  { name: "categories", type: "hash", count: 8, percentage: "<1%" },
  { name: "derivedParameters", type: "hash", count: 1, percentage: "<1%" },
  { name: "failureAdvisories", type: "hash", count: 1, percentage: "<1%" },
  { name: "NoonAllPacketsInfoSinceDeparture", type: "hash", count: 1 },
  { name: "ParameterMapping", type: "hash", count: 2, percentage: "<1%" },
  { name: "ruleBlocks", type: "hash", count: 1, percentage: "<1%" },
  { name: "ruleConfigs", type: "hash", count: 1, percentage: "<1%" },
  { name: "ruleParameterMapping", type: "hash", count: 1, percentage: "<1%" },
  { name: "standardParameter", type: "hash", count: 1, percentage: "<1%" },
  { name: "Users", type: "hash", count: 208, percentage: "64%" },
  { name: "vessel", type: "hash", count: 33, percentage: "10%" },
  { name: "VesselJourneyCounter", type: "hash", count: 1, percentage: "<1%" },
  { name: "widgetFile", type: "hash", count: 5, percentage: "2%" },
];
```

---

### 4. Content Panel

**File**: `src/components/database/ContentPanel/ContentPanel.jsx`

**Tabs** (horizontal):

- Documents (with count badge: 8)
- Aggregations
- Schema
- Indexes (with count badge: 1)
- Validation

**Query Tabs** (above content):

- My Queries
- categories (active, with × close button)
- - (add new tab)

---

### 5. Query Bar

**File**: `src/components/database/QueryBar/QueryBar.jsx`

**Elements**:

- Filter input: `{ }` with dropdown
- Generate query button
- Explain button
- Reset button
- Find button (primary)
- Options dropdown
- Code view toggle `</>`

---

### 6. Action Bar

**File**: `src/components/database/ActionBar/ActionBar.jsx`

**Elements**:

- ADD DATA dropdown (green button)
- EXPORT DATA dropdown
- UPDATE button
- DELETE button
- Pagination: `1 - 8 of 8`
- Navigation arrows
- View toggle (list/json/table icons)

---

### 7. Data View (Document List)

**File**: `src/components/database/DataView/DataView.jsx`

**Elements per document**:

- Expand/collapse toggle
- Document content (JSON-like)
- Hover actions: Edit, Clone, Copy, Delete

**Document Card**:

```jsx
<DocumentCard>
  <ExpandToggle />
  <DocumentContent>
    <Field name="_id" value="ObjectId('661f9062c3966d023d3b5618')" type="objectId" />
    <Field name="categoryName" value="HSSE" type="string" />
    <Field name="isDeleted" value={false} type="boolean" />
    <Field name="isSyncedBy" value="Array (1)" type="array" expandable />
    <Field name="createdAt" value="2024-04-17T09:03:30.337+00:00" type="date" />
    <Field name="updatedAt" value="2025-01-15T05:49:00.936+00:00" type="date" />
  </DocumentContent>
  <HoverActions>
    <IconButton icon={Edit} title="Edit" />
    <IconButton icon={Copy} title="Clone" />
    <IconButton icon={Clipboard} title="Copy" />
    <IconButton icon={Trash} title="Delete" />
  </HoverActions>
</DocumentCard>
```

---

### 8. Footer Bar

**File**: `src/components/database/Footer/Footer.jsx`

**Elements**:

- CLI button
- Command Helper button
- Profiler button

---

## Styling Guidelines

### Colors (use existing CSS variables)

```css
/* Background layers */
--bg-primary: #1e1e1e; /* Main content */
--bg-secondary: #252526; /* Panels */
--bg-tertiary: #2d2d30; /* Cards, elevated */

/* Text */
--text-primary: #e0e0e0;
--text-secondary: #858585;
--text-muted: #5a5a5a;

/* Accents */
--accent-primary: #c62828; /* Red buttons */
--accent-green: #2e7d32; /* Add/Success */
--accent-blue: #1976d2; /* Links, info */

/* Field type colors */
--type-string: #ce9178; /* Orange */
--type-number: #b5cea8; /* Green */
--type-boolean: #569cd6; /* Blue */
--type-date: #9cdcfe; /* Light blue */
--type-objectId: #dcdcaa; /* Yellow */
--type-array: #c586c0; /* Purple */
--type-null: #808080; /* Gray */
```

### Spacing

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-6: 24px;
--space-8: 32px;
```

---

## Implementation Order

1. **DatabaseExplorer.jsx** - Main grid layout
2. **KeysBrowser.jsx** - Left panel with mock keys
3. **ContentPanel.jsx** - Tab structure
4. **DocumentsTab.jsx** - Document list with mock data
5. **QueryBar.jsx** - Filter/query section
6. **ActionBar.jsx** - CRUD buttons
7. **DocumentCard.jsx** - Single document display
8. **Header.jsx** - Breadcrumb and status
9. **Footer.jsx** - Bottom bar

---

## Route Configuration

Update `App.jsx`:

```jsx
<Routes>
  <Route path="/" element={<ConnectionDashboard />} />
  <Route path="/database/:connectionId" element={<DatabaseExplorer />} />
</Routes>
```

---

## Mock Data File

Create `src/mock/databaseMockData.js` for all mock data during Phase 1.
