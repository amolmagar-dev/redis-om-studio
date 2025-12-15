# 06 - Index Manager Module

## Overview

The Index Manager module provides a visual interface for managing RediSearch indexes that power Redis OM queries. Users can view existing indexes, create new ones from schemas, analyze index performance, and troubleshoot indexing issues.

## Background: RediSearch Indexes

Redis OM uses RediSearch under the hood for powerful querying capabilities. Each schema can have an associated index that enables:

- Full-text search on text fields
- Exact match on string fields (TAG)
- Numeric range queries
- Geo-spatial queries
- Sorting capabilities

### Index Creation Example

```javascript
// Redis OM creates indexes automatically when you call:
await schema.createIndex();

// This creates a RediSearch index like:
// FT.CREATE album:index ON HASH PREFIX 1 album:
//   SCHEMA artist TAG title TEXT year NUMERIC SORTABLE
```

## User Stories

1. **As a user**, I want to see all indexes in my Redis database
2. **As a user**, I want to view the schema/structure of an index
3. **As a user**, I want to create an index from a schema definition
4. **As a user**, I want to drop an index I no longer need
5. **As a user**, I want to see index statistics (size, doc count)
6. **As a user**, I want to rebuild an index if it gets out of sync
7. **As a user**, I want to see which fields are indexed and how
8. **As a user**, I want to diagnose indexing problems

## UI Components

### 1. Index List View

```
┌─────────────────────────────────────────────────────────────────┐
│ Index Manager                                                   │
├─────────────────────────────────────────────────────────────────┤
│ [+ Create Index]               [🔄 Refresh]    [Search...]      │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Index Name       │ Prefix   │ Docs  │ Size   │ Status  │ ⋮ │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ 🔍 album:index   │ album:   │ 1,234 │ 2.3 MB │ 🟢 Active│ ⋮ │ │
│ │ 🔍 user:index    │ user:    │ 5,678 │ 8.1 MB │ 🟢 Active│ ⋮ │ │
│ │ 🔍 product:index │ product: │ 892   │ 1.2 MB │ 🟡 Building│⋮│ │
│ │ 🔍 order:index   │ order:   │ 0     │ 0 B    │ 🔴 Empty │ ⋮ │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Click an index to view details                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Index Detail View

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back to Indexes     album:index                    [⋮ Actions]│
├─────────────────────────────────────────────────────────────────┤
│ [Overview] [Schema] [Statistics] [Query Console]                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Index Information                                               │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Name:           album:index                                 │ │
│ │ Key Prefix:     album:                                      │ │
│ │ Data Structure: HASH                                        │ │
│ │ Documents:      1,234                                       │ │
│ │ Index Size:     2.3 MB                                      │ │
│ │ Status:         Active                                      │ │
│ │ Created:        2024-01-15 10:30:00                         │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Quick Actions                                                   │
│ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐        │
│ │ 🔄 Rebuild│ │ 🗑 Drop   │ │ 📋 Copy   │ │ 📊 Stats  │        │
│ └───────────┘ └───────────┘ └───────────┘ └───────────┘        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3. Index Schema Tab

```
┌─────────────────────────────────────────────────────────────────┐
│ Index Schema                                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Field Name  │ Type    │ Options                             │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ artist      │ TAG     │ SEPARATOR: ,                        │ │
│ │ title       │ TEXT    │ WEIGHT: 1.0                         │ │
│ │ year        │ NUMERIC │ SORTABLE                            │ │
│ │ genres      │ TAG     │ SEPARATOR: ,                        │ │
│ │ available   │ TAG     │ -                                   │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ RediSearch Definition                                           │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ FT.CREATE album:index ON HASH PREFIX 1 album:               │ │
│ │   SCHEMA                                                    │ │
│ │     artist TAG SEPARATOR ","                                │ │
│ │     title TEXT WEIGHT 1.0                                   │ │
│ │     year NUMERIC SORTABLE                                   │ │
│ │     genres TAG SEPARATOR ","                                │ │
│ │     available TAG                                           │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                          [📋]   │
└─────────────────────────────────────────────────────────────────┘
```

### 4. Index Statistics Tab

```
┌─────────────────────────────────────────────────────────────────┐
│ Index Statistics                                    [🔄 Refresh]│
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Documents                          Memory Usage                 │
│ ┌─────────────────────────┐       ┌─────────────────────────┐  │
│ │  📄 1,234              │       │  💾 2.3 MB              │  │
│ │  Total Documents        │       │  Total Memory           │  │
│ └─────────────────────────┘       └─────────────────────────┘  │
│                                                                 │
│ Indexing Status                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ████████████████████████████████████████ 100%               │ │
│ │ All documents indexed                                       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Field Statistics                                                │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Field      │ Terms    │ Memory  │ Records                   │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ artist     │ 342      │ 45 KB   │ 1,234                     │ │
│ │ title      │ 8,456    │ 1.2 MB  │ 1,234                     │ │
│ │ year       │ 54       │ 12 KB   │ 1,234                     │ │
│ │ genres     │ 28       │ 8 KB    │ 1,234                     │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Performance Metrics                                             │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Avg Query Time:     2.3 ms                                  │ │
│ │ Queries/sec:        156                                     │ │
│ │ Index Lag:          0 docs                                  │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 5. Create Index Modal

```
┌─────────────────────────────────────────────────────────────────┐
│ Create Index                                              [×]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Create From                                                     │
│ ○ Schema Definition    ● Manual Configuration                  │
│                                                                 │
│ Index Name *                                                    │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ myindex                                                  │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Key Prefix *                                                    │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ myentity:                                                │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Data Structure                                                  │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ HASH                                                  ▼  │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Fields                                            [+ Add Field] │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ name       │ [TEXT    ▼] │ ☐ Sortable │ [×]                │ │
│ │ category   │ [TAG     ▼] │ ☐ Sortable │ [×]                │ │
│ │ price      │ [NUMERIC ▼] │ ☑ Sortable │ [×]                │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│                                     [Cancel] [Create Index]     │
└─────────────────────────────────────────────────────────────────┘
```

### 6. Query Console (Index Testing)

```
┌─────────────────────────────────────────────────────────────────┐
│ Query Console - album:index                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Enter RediSearch Query:                                         │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ @artist:{Pink Floyd} @year:[1970 1980]                   │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Options:                                                        │
│ SORTBY: [year    ▼]  [ASC ▼]                                   │
│ LIMIT:  Offset [0   ]  Count [10  ]                            │
│ ☐ Return scores   ☐ Explain query                              │
│                                                                 │
│ [▶ Execute]                                                     │
│                                                                 │
│ ─────────────────────────────────────────────────────────────   │
│                                                                 │
│ Results (5 matches)                              ⏱ 1.2 ms       │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ album:01HXYZ... │ {"artist":"Pink Floyd","year":1973...}   │ │
│ │ album:01HXYZ... │ {"artist":"Pink Floyd","year":1975...}   │ │
│ │ album:01HXYZ... │ {"artist":"Pink Floyd","year":1977...}   │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Data Model

### Index Info Object

```javascript
const indexInfo = {
  name: string,           // Index name
  prefix: string[],       // Key prefixes
  dataStructure: 'HASH' | 'JSON',

  stats: {
    numDocs: number,      // Number of indexed documents
    maxDocId: number,
    numTerms: number,     // Unique terms in index
    numRecords: number,   // Total records
    invertedSize: number, // Inverted index size (bytes)
    offsetVectorsSize: number,
    docTableSize: number,
    sortableValuesSize: number,
    keyTableSize: number,
    totalIndexingTime: number,
    percentIndexed: number,
    isIndexing: boolean,
  },

  fields: [
    {
      name: string,
      type: 'TEXT' | 'TAG' | 'NUMERIC' | 'GEO',
      options: {
        sortable: boolean,
        noindex: boolean,
        weight: number,      // For TEXT
        separator: string,   // For TAG
        caseSensitive: boolean,
      }
    }
  ],

  // Metadata
  createdAt: Date,
  definition: string,     // Raw FT.CREATE command
};
```

## Component Structure

```
src/
├── pages/
│   └── IndexManager/
│       ├── IndexManager.jsx         # Main page
│       ├── IndexManager.css
│       ├── IndexList.jsx            # List view
│       ├── IndexDetail.jsx          # Detail view
│       └── IndexStats.jsx           # Statistics
├── components/
│   └── index/
│       ├── CreateIndexModal/
│       │   ├── CreateIndexModal.jsx
│       │   └── CreateIndexModal.css
│       ├── IndexFieldRow/
│       │   ├── IndexFieldRow.jsx
│       │   └── IndexFieldRow.css
│       ├── QueryConsole/
│       │   ├── QueryConsole.jsx
│       │   └── QueryConsole.css
│       └── IndexStatusBadge/
│           ├── IndexStatusBadge.jsx
│           └── IndexStatusBadge.css
├── hooks/
│   └── useIndexes.js
└── services/
    └── indexService.js
```

## API Endpoints

```javascript
// List all indexes
GET /api/connections/:connId/indexes
Response: { success: boolean, data: IndexInfo[] }

// Get index details
GET /api/connections/:connId/indexes/:indexName
Response: { success: boolean, data: IndexInfo }

// Create index
POST /api/connections/:connId/indexes
Body: { name, prefix, structure, fields }
Response: { success: boolean, data: IndexInfo }

// Drop index
DELETE /api/connections/:connId/indexes/:indexName
Query: { deleteDocuments?: boolean }
Response: { success: boolean }

// Rebuild index (drop and recreate)
POST /api/connections/:connId/indexes/:indexName/rebuild
Response: { success: boolean }

// Execute raw RediSearch query
POST /api/connections/:connId/indexes/:indexName/search
Body: { query, options }
Response: { success: boolean, data: { results, total, time } }

// Get index info (FT.INFO)
GET /api/connections/:connId/indexes/:indexName/info
Response: { success: boolean, data: DetailedIndexInfo }

// Sync index from schema
POST /api/connections/:connId/schemas/:schemaId/sync-index
Response: { success: boolean, indexName: string }
```

## Redis Commands Reference

### Index Management Commands

```redis
# List all indexes
FT._LIST

# Get index info
FT.INFO indexName

# Create index
FT.CREATE indexName ON HASH PREFIX 1 prefix:
  SCHEMA field1 TEXT field2 NUMERIC SORTABLE

# Drop index
FT.DROPINDEX indexName [DD]

# Search
FT.SEARCH indexName "@field:value" SORTBY field ASC LIMIT 0 10

# Aggregate
FT.AGGREGATE indexName "@field:value" GROUPBY 1 @field REDUCE COUNT 0 AS count

# Explain query
FT.EXPLAIN indexName "query"

# Get configuration
FT.CONFIG GET *
```

## Implementation Tasks

### Phase 1: Index Listing

- [ ] Create IndexManager page with routing
- [ ] Build IndexList component
- [ ] Implement FT.\_LIST and FT.INFO API endpoints
- [ ] Display index basic info (name, docs, size)
- [ ] Status indicators (active, building, empty)

### Phase 2: Index Details

- [ ] Build IndexDetail component
- [ ] Schema tab showing fields
- [ ] Copy index definition button
- [ ] Link to associated schema (if exists)

### Phase 3: Index Statistics

- [ ] Build IndexStats component
- [ ] Parse FT.INFO response
- [ ] Display memory usage
- [ ] Display indexing progress
- [ ] Field-level statistics

### Phase 4: Index Creation

- [ ] Build CreateIndexModal component
- [ ] Manual index configuration
- [ ] Create from schema option
- [ ] Field type selector
- [ ] Field options (sortable, weight, etc.)

### Phase 5: Index Operations

- [ ] Drop index with confirmation
- [ ] Rebuild index functionality
- [ ] Sync index with schema

### Phase 6: Query Console

- [ ] Build QueryConsole component
- [ ] Raw query input
- [ ] Query options (sort, limit)
- [ ] Results display
- [ ] Query timing

### Phase 7: Polish

- [ ] Loading states
- [ ] Error handling
- [ ] Refresh functionality
- [ ] Keyboard shortcuts

## Error Handling

| Scenario           | User Message                      | Action                  |
| ------------------ | --------------------------------- | ----------------------- |
| Index not found    | "Index '{name}' not found"        | Refresh list            |
| Create failed      | "Failed to create index: {error}" | Show details            |
| Drop failed        | "Cannot drop index while in use"  | Show active queries     |
| Query syntax error | "Invalid query syntax: {error}"   | Highlight error         |
| Module not loaded  | "RediSearch module not installed" | Show installation guide |

## Testing Checklist

- [ ] List all indexes
- [ ] View index details
- [ ] View index schema
- [ ] View index statistics
- [ ] Create index manually
- [ ] Create index from schema
- [ ] Drop index
- [ ] Rebuild index
- [ ] Execute raw query
- [ ] Copy index definition
- [ ] Handle RediSearch not installed
- [ ] Handle empty index
- [ ] Handle building index
