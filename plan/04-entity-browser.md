# 04 - Entity Browser Module

## Overview

The Entity Browser is the primary interface for viewing, searching, and managing Redis OM entities. Unlike traditional key-value browsers that show raw Redis data, this module presents data as structured objects according to their schema definitions.

## Inspiration

- **MongoDB Compass Documents Tab**: Table/JSON/Tree views, inline editing
- **RedisInsight Browser**: Key filtering, CRUD operations
- **Notion Database Views**: Multiple view types, column customization

## User Stories

1. **As a user**, I want to browse all entities of a specific schema
2. **As a user**, I want to search entities using filters and queries
3. **As a user**, I want to view entity details in different formats (Table, JSON, Card)
4. **As a user**, I want to edit entity fields inline
5. **As a user**, I want to create new entities
6. **As a user**, I want to delete single or multiple entities
7. **As a user**, I want to export entity data (JSON, CSV)
8. **As a user**, I want to see the raw Redis key for an entity
9. **As a user**, I want to copy entity data to clipboard
10. **As a user**, I want to paginate through large datasets

## UI Components

### 1. Browser Main View

```
┌─────────────────────────────────────────────────────────────────┐
│ Browser                                                         │
├─────────────────────────────────────────────────────────────────┤
│ Schema: [Album        ▼]                                        │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ [+ New Entity]  [🔄 Refresh]              [Table|JSON|Card] │ │
│ │                                                             │ │
│ │ Filter: [+ Add Filter]                                      │ │
│ │ ┌─────────────────────────────────────────────────────────┐ │ │
│ │ │ artist = "Pink Floyd"  [×]    year >= 1970  [×]         │ │ │
│ │ └─────────────────────────────────────────────────────────┘ │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ Showing 1-10 of 156 entities           [Search...]    [⚙]  │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ □ │ artist      │ title                  │ year │ genres   │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ □ │ Pink Floyd  │ The Dark Side of Moon  │ 1973 │ rock     │ │
│ │ □ │ Pink Floyd  │ Wish You Were Here     │ 1975 │ rock     │ │
│ │ □ │ Pink Floyd  │ The Wall               │ 1979 │ rock     │ │
│ │ □ │ Led Zeppelin│ IV                     │ 1971 │ rock     │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ [◀ Prev] Page 1 of 16 [Next ▶]           Items per page: [10▼] │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Table View (Default)

```
┌─────────────────────────────────────────────────────────────────┐
│ □ │ artist ↕    │ title ↕             │ year ↕ │ genres   │ ⋮  │
├─────────────────────────────────────────────────────────────────┤
│ □ │ Pink Floyd  │ The Dark Side of... │ 1973   │ rock,prog│ ⋮  │
│   │             │                     │        │          │    │
│ □ │ Pink Floyd  │ Wish You Were Here  │ 1975   │ rock,prog│ ⋮  │
│   │             │                     │        │          │    │
│ □ │ The Beatles │ Abbey Road          │ 1969   │ rock,pop │ ⋮  │
└─────────────────────────────────────────────────────────────────┘

Features:
- Sortable columns (click header)
- Resizable columns (drag border)
- Show/Hide columns (settings)
- Inline editing (double-click cell)
- Row selection (checkbox)
- Context menu (kebab menu)
```

### 3. JSON View

```
┌─────────────────────────────────────────────────────────────────┐
│ {                                                               │
│   "entityId": "01HXYZ...",                                     │
│   "artist": "Pink Floyd",                                      │
│   "title": "The Dark Side of the Moon",                        │
│   "year": 1973,                                                │
│   "genres": ["rock", "progressive"],                           │
│   "outOfPublication": false                                    │
│ }                                                               │
│ ──────────────────────────────────────────────────────────────  │
│ {                                                               │
│   "entityId": "01HXYZ...",                                     │
│   "artist": "Pink Floyd",                                      │
│   "title": "Wish You Were Here",                               │
│   ...                                                          │
│ }                                                               │
└─────────────────────────────────────────────────────────────────┘

Features:
- Syntax highlighted JSON
- Collapsible objects/arrays
- Copy single entity
- Edit mode toggle
```

### 4. Card View

```
┌─────────────────────────────────────────────────────────────────┐
│ ┌───────────────────┐  ┌───────────────────┐  ┌───────────────┐ │
│ │ □ Pink Floyd  [⋮] │  │ □ Pink Floyd  [⋮] │  │ □ Beatles [⋮] │ │
│ │ ─────────────────│  │ ─────────────────│  │ ────────────── │ │
│ │ The Dark Side... │  │ Wish You Were... │  │ Abbey Road     │ │
│ │                  │  │                  │  │                │ │
│ │ 🎵 1973         │  │ 🎵 1975          │  │ 🎵 1969        │ │
│ │ rock, prog      │  │ rock, prog       │  │ rock, pop      │ │
│ └───────────────────┘  └───────────────────┘  └───────────────┘ │
│ ┌───────────────────┐  ┌───────────────────┐  ┌───────────────┐ │
│ │ ...               │  │ ...               │  │ ...           │ │
│ └───────────────────┘  └───────────────────┘  └───────────────┘ │
└─────────────────────────────────────────────────────────────────┘

Features:
- Grid layout
- Customizable card template
- Primary field as title
- Secondary fields as preview
```

### 5. Entity Detail Panel (Side Panel)

```
┌─────────────────────────────────────────────────────────────────┐
│ Entity Details                                            [×]  │
├─────────────────────────────────────────────────────────────────┤
│ ID: 01HXYZ...                                    [📋] [🗑] [✏] │
│ Key: album:01HXYZ...                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ artist                                                          │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ Pink Floyd                                               │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ title                                                           │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ The Dark Side of the Moon                                │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ year                                                            │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ 1973                                                     │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ genres                                                          │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ rock, progressive                                        │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│                                      [Cancel] [Save Changes]    │
└─────────────────────────────────────────────────────────────────┘
```

### 6. Create Entity Modal

```
┌─────────────────────────────────────────────────────────────────┐
│ Create New Album                                          [×]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ artist *                                                        │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │                                                          │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ title *                                                         │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │                                                          │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ year                                                            │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │                                                          │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ genres (comma separated)                                        │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │                                                          │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│                                        [Cancel] [Create Entity] │
└─────────────────────────────────────────────────────────────────┘
```

### 7. Filter Builder

```
┌─────────────────────────────────────────────────────────────────┐
│ Filter Entities                                                 │
├─────────────────────────────────────────────────────────────────┤
│ ┌──────────────┐ ┌──────┐ ┌──────────────────────┐ [×]         │
│ │ artist     ▼│ │ =  ▼│ │ Pink Floyd           │             │
│ └──────────────┘ └──────┘ └──────────────────────┘             │
│                                                                 │
│ [AND ▼]                                                         │
│                                                                 │
│ ┌──────────────┐ ┌──────┐ ┌──────────────────────┐ [×]         │
│ │ year       ▼│ │ >= ▼│ │ 1970                 │             │
│ └──────────────┘ └──────┘ └──────────────────────┘             │
│                                                                 │
│ [+ Add Condition]                                               │
│                                                                 │
│                                         [Clear] [Apply Filter]  │
└─────────────────────────────────────────────────────────────────┘

Operators by type:
- string: =, !=, contains, startsWith
- text: contains (full-text), matches (wildcard)
- number: =, !=, <, <=, >, >=, between
- boolean: is true, is false
- date: before, after, between
- point: near (radius)
```

## Data Model

### Entity Object (from Redis OM)

```javascript
const entity = {
  entityId: string, // Redis OM generated ID (ULID)
  [fieldName]: value, // Dynamic fields based on schema

  // Redis OM internal
  [EntityKeySymbol]: string, // Full Redis key
};
```

### Filter Definition

```javascript
const filter = {
  id: string,
  field: string, // Field name
  operator: string, // Comparison operator
  value: any, // Filter value
  type: "AND" | "OR", // Logical connector to next
};
```

### View Configuration

```javascript
const viewConfig = {
  type: 'table' | 'json' | 'card',
  columns: [               // For table view
    { field: string, width: number, visible: boolean }
  ],
  sortBy: string,
  sortOrder: 'asc' | 'desc',
  pageSize: number,
  filters: Filter[],
};
```

## Component Structure

```
src/
├── pages/
│   └── EntityBrowser/
│       ├── EntityBrowser.jsx        # Main page
│       ├── EntityBrowser.css
│       ├── TableView.jsx            # Table view component
│       ├── JsonView.jsx             # JSON view component
│       ├── CardView.jsx             # Card view component
│       └── EntityDetail.jsx         # Detail side panel
├── components/
│   └── browser/
│       ├── FilterBuilder/
│       │   ├── FilterBuilder.jsx
│       │   ├── FilterBuilder.css
│       │   └── FilterCondition.jsx
│       ├── EntityForm/
│       │   ├── EntityForm.jsx
│       │   └── EntityForm.css
│       ├── Pagination/
│       │   ├── Pagination.jsx
│       │   └── Pagination.css
│       ├── ColumnSelector/
│       │   ├── ColumnSelector.jsx
│       │   └── ColumnSelector.css
│       └── ViewToggle/
│           ├── ViewToggle.jsx
│           └── ViewToggle.css
├── hooks/
│   ├── useEntities.js
│   └── useEntityFilters.js
└── services/
    └── entityService.js
```

## API Endpoints

```javascript
// List entities with pagination and filters
GET /api/connections/:connId/schemas/:schemaId/entities
Query: { page, limit, sort, order, filters }
Response: {
  success: boolean,
  data: Entity[],
  total: number,
  page: number,
  totalPages: number
}

// Get single entity
GET /api/connections/:connId/entities/:entityId
Response: { success: boolean, data: Entity }

// Create entity
POST /api/connections/:connId/schemas/:schemaId/entities
Body: { [field]: value }
Response: { success: boolean, data: Entity }

// Update entity
PUT /api/connections/:connId/entities/:entityId
Body: { [field]: value }
Response: { success: boolean, data: Entity }

// Delete entity
DELETE /api/connections/:connId/entities/:entityId
Response: { success: boolean }

// Bulk delete
DELETE /api/connections/:connId/schemas/:schemaId/entities
Body: { ids: string[] }
Response: { success: boolean, deleted: number }

// Export entities
GET /api/connections/:connId/schemas/:schemaId/entities/export
Query: { format: 'json' | 'csv', filters }
Response: File download

// Search entities (full-text)
GET /api/connections/:connId/schemas/:schemaId/search
Query: { q: string, page, limit }
Response: { success: boolean, data: Entity[], total: number }
```

## Redis OM Integration

### Repository Operations

```javascript
import { Repository } from 'redis-om';

// Create repository from schema
const albumRepository = new Repository(albumSchema, client);

// Search with filters
const albums = await albumRepository
  .search()
  .where('artist').equals('Pink Floyd')
  .and('year').gte(1970)
  .sortBy('year', 'ASC')
  .page(offset, count)
  .return.all();

// Full-text search
const results = await albumRepository
  .search()
  .where('title').matches('dark*')
  .return.all();

// CRUD operations
const newAlbum = await albumRepository.save({ artist: 'Queen', ... });
const album = await albumRepository.fetch(entityId);
await albumRepository.remove(entityId);
```

## Implementation Tasks

### Phase 1: Core Browser

- [ ] Create EntityBrowser page with routing
- [ ] Implement schema selector dropdown
- [ ] Build TableView component
- [ ] Add pagination component
- [ ] Implement basic entity listing

### Phase 2: CRUD Operations

- [ ] Create entity modal
- [ ] Edit entity (side panel)
- [ ] Delete single entity
- [ ] Bulk selection and delete
- [ ] Inline editing in table

### Phase 3: Filtering & Search

- [ ] Build FilterBuilder component
- [ ] Implement filter operators for each field type
- [ ] Full-text search input
- [ ] Save/load filter presets

### Phase 4: Alternative Views

- [ ] JsonView component
- [ ] CardView component
- [ ] View toggle UI
- [ ] View-specific settings

### Phase 5: Advanced Features

- [ ] Column show/hide selector
- [ ] Column resizing
- [ ] Sortable columns
- [ ] Export to JSON/CSV
- [ ] Copy entity to clipboard
- [ ] Keyboard navigation

### Phase 6: Polish

- [ ] Loading states
- [ ] Empty states
- [ ] Error handling
- [ ] Performance optimization (virtualization for large lists)

## Performance Considerations

1. **Pagination**: Always paginate, never load all entities
2. **Virtual Scrolling**: For large datasets, use react-window or similar
3. **Debounced Filters**: Debounce filter inputs to reduce API calls
4. **Caching**: Cache entity data with React Query or SWR
5. **Partial Loading**: Load visible columns only

## Error Handling

| Scenario          | User Message                                 | Action                |
| ----------------- | -------------------------------------------- | --------------------- |
| No entities found | "No entities match your criteria"            | Show empty state      |
| Entity not found  | "Entity not found or was deleted"            | Refresh list          |
| Save failed       | "Failed to save entity: {error}"             | Show error, keep form |
| Delete failed     | "Failed to delete entity"                    | Retry option          |
| Search timeout    | "Search took too long. Try narrower filters" | Suggest filters       |

## Testing Checklist

- [ ] Browse entities in table view
- [ ] Browse entities in JSON view
- [ ] Browse entities in card view
- [ ] Create new entity
- [ ] Edit entity via side panel
- [ ] Edit entity inline (table)
- [ ] Delete single entity
- [ ] Delete multiple entities
- [ ] Filter by string field
- [ ] Filter by number field
- [ ] Filter by boolean field
- [ ] Combine multiple filters
- [ ] Full-text search
- [ ] Sort by column
- [ ] Paginate results
- [ ] Export to JSON
- [ ] Export to CSV
- [ ] Copy entity to clipboard
