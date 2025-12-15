# 03 - Schema Designer Module

## Overview

The Schema Designer is a core module that allows users to define, visualize, and manage Redis OM schemas. Unlike traditional Redis tools that work with raw key-value pairs, this module provides a structured, object-oriented approach to data modeling.

## What is Redis OM?

Redis OM (Object Mapping) is a library that allows developers to work with Redis data using object-oriented patterns. It provides:

- **Entity Definitions**: Define data structures with typed fields
- **Automatic Indexing**: RediSearch integration for queries
- **Repository Pattern**: CRUD operations on entities
- **Query Building**: Fluent API for data retrieval

### Redis OM Schema Example

```javascript
import { Entity, Schema } from "redis-om";

class Album extends Entity {}

const albumSchema = new Schema(Album, {
  artist: { type: "string" },
  title: { type: "text" },
  year: { type: "number" },
  genres: { type: "string[]" },
  outOfPublication: { type: "boolean" },
});
```

## User Stories

1. **As a user**, I want to create a new schema visually without writing code
2. **As a user**, I want to view all existing schemas in my database
3. **As a user**, I want to edit schema fields and their configurations
4. **As a user**, I want to see the JavaScript/TypeScript code for my schema
5. **As a user**, I want to delete schemas I no longer need
6. **As a user**, I want to duplicate schemas as templates
7. **As a user**, I want to see which indexes are created for a schema
8. **As a user**, I want to version control my schemas
9. **As a user**, I want to export/import schema definitions

## Redis OM Field Types

| Type       | Description          | Indexed By Default | Example                                 |
| ---------- | -------------------- | ------------------ | --------------------------------------- |
| `string`   | Exact string match   | Yes (TAG)          | `"rock"`                                |
| `text`     | Full-text searchable | Yes (TEXT)         | `"The Dark Side of the Moon"`           |
| `number`   | Numeric value        | Yes (NUMERIC)      | `1973`                                  |
| `boolean`  | True/False           | Yes (TAG)          | `true`                                  |
| `string[]` | Array of strings     | Yes (TAG)          | `["rock", "progressive"]`               |
| `date`     | Date/timestamp       | Yes (NUMERIC)      | `new Date()`                            |
| `point`    | Geo location         | Yes (GEO)          | `{ longitude: -122.4, latitude: 37.8 }` |

## UI Components

### 1. Schema List View

```
┌─────────────────────────────────────────────────────────────────┐
│ Schemas                                                         │
├─────────────────────────────────────────────────────────────────┤
│ [+ New Schema]                      [Search schemas...]         │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 📄 Album                                              [⋮]  │ │
│ │    5 fields • 3 indexed • Last modified: 2 days ago        │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ 📄 User                                               [⋮]  │ │
│ │    8 fields • 6 indexed • Last modified: 1 week ago        │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ 📄 Product                                            [⋮]  │ │
│ │    12 fields • 8 indexed • Last modified: 3 weeks ago      │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Schema Editor

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back to Schemas     Album                         [Save] [⋮] │
├─────────────────────────────────────────────────────────────────┤
│ [Fields] [Indexes] [Preview] [Code]                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Schema Name                        Entity Prefix                │
│ ┌────────────────────────────┐    ┌────────────────────────┐   │
│ │ Album                      │    │ album                  │   │
│ └────────────────────────────┘    └────────────────────────┘   │
│                                                                 │
│ Fields                                           [+ Add Field]  │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ≡ artist    │ string  │ ✓ indexed │ [Edit] [×]            │ │
│ │ ≡ title     │ text    │ ✓ indexed │ [Edit] [×]            │ │
│ │ ≡ year      │ number  │ ✓ indexed │ [Edit] [×]            │ │
│ │ ≡ genres    │ string[]│ ✓ indexed │ [Edit] [×]            │ │
│ │ ≡ available │ boolean │ ✓ indexed │ [Edit] [×]            │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3. Field Editor Modal

```
┌─────────────────────────────────────────────────────────────────┐
│ Edit Field                                                 [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Field Name *                                                    │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ artist                                                   │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Field Type *                                                    │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ string                                              ▼    │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Options                                                         │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ ☑ Indexed (searchable via RediSearch)                    │   │
│ │ ☑ Sortable (enable sorting on this field)                │   │
│ │ ☐ Case Sensitive (for string/text fields)                │   │
│ │ ☐ Stemming (enable word stemming for text fields)        │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Default Value                                                   │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │                                                          │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│                                        [Cancel] [Save Field]    │
└─────────────────────────────────────────────────────────────────┘
```

### 4. Code Preview Tab

```
┌─────────────────────────────────────────────────────────────────┐
│ [JavaScript ▼]                                     [📋 Copy]    │
├─────────────────────────────────────────────────────────────────┤
│ import { Entity, Schema } from 'redis-om';                      │
│                                                                 │
│ class Album extends Entity {}                                   │
│                                                                 │
│ export const albumSchema = new Schema(Album, {                  │
│   artist: { type: 'string' },                                   │
│   title: { type: 'text' },                                      │
│   year: { type: 'number' },                                     │
│   genres: { type: 'string[]' },                                 │
│   outOfPublication: { type: 'boolean' }                         │
│ }, {                                                            │
│   dataStructure: 'HASH'                                         │
│ });                                                             │
│                                                                 │
│ // Create the index                                             │
│ // await albumSchema.createIndex();                             │
└─────────────────────────────────────────────────────────────────┘
```

### 5. Visual Schema Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Album                                   │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │                                                             │ │
│ │   ┌──────────────────────────────────────┐                  │ │
│ │   │ 📄 Album                             │                  │ │
│ │   │ ────────────────────────────────────│                  │ │
│ │   │ 🔤 artist      : string    [TAG]    │                  │ │
│ │   │ 📝 title       : text      [TEXT]   │                  │ │
│ │   │ 🔢 year        : number    [NUM]    │                  │ │
│ │   │ 📋 genres      : string[]  [TAG]    │                  │ │
│ │   │ ✓  available   : boolean   [TAG]    │                  │ │
│ │   └──────────────────────────────────────┘                  │ │
│ │                                                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Data Model

### Schema Definition Object

```javascript
const schemaDefinition = {
  id: string, // Unique identifier
  name: string, // Schema name (e.g., "Album")
  entityName: string, // Entity class name
  prefix: string, // Redis key prefix (e.g., "album")
  dataStructure: "HASH" | "JSON", // Storage format

  fields: [
    {
      id: string,
      name: string, // Field name
      type: FieldType, // string, text, number, etc.
      indexed: boolean, // Include in RediSearch index
      sortable: boolean, // Enable sorting
      caseSensitive: boolean, // For string/text
      stemming: boolean, // For text fields
      separator: string, // For string[] fields
      defaultValue: any, // Default value
      required: boolean, // Validation
    },
  ],

  // Metadata
  createdAt: Date,
  updatedAt: Date,
  version: number,
  description: string,
};
```

## Component Structure

```
src/
├── pages/
│   └── SchemaDesigner/
│       ├── SchemaDesigner.jsx       # Main page
│       ├── SchemaDesigner.css
│       ├── SchemaList.jsx           # List view
│       ├── SchemaEditor.jsx         # Edit view
│       └── SchemaPreview.jsx        # Visual diagram
├── components/
│   └── schema/
│       ├── FieldEditor/
│       │   ├── FieldEditor.jsx
│       │   └── FieldEditor.css
│       ├── FieldRow/
│       │   ├── FieldRow.jsx
│       │   └── FieldRow.css
│       ├── TypeSelector/
│       │   ├── TypeSelector.jsx
│       │   └── TypeSelector.css
│       └── CodePreview/
│           ├── CodePreview.jsx
│           └── CodePreview.css
├── hooks/
│   └── useSchemas.js
└── services/
    └── schemaService.js
```

## API Endpoints

```javascript
// Get all schemas for a connection
GET /api/connections/:connId/schemas
Response: { success: boolean, data: SchemaDefinition[] }

// Get single schema
GET /api/connections/:connId/schemas/:schemaId
Response: { success: boolean, data: SchemaDefinition }

// Create new schema
POST /api/connections/:connId/schemas
Body: SchemaDefinition
Response: { success: boolean, data: SchemaDefinition }

// Update schema
PUT /api/connections/:connId/schemas/:schemaId
Body: Partial<SchemaDefinition>
Response: { success: boolean, data: SchemaDefinition }

// Delete schema
DELETE /api/connections/:connId/schemas/:schemaId
Response: { success: boolean }

// Create/Update RediSearch index for schema
POST /api/connections/:connId/schemas/:schemaId/index
Response: { success: boolean, indexName: string }

// Drop RediSearch index
DELETE /api/connections/:connId/schemas/:schemaId/index
Response: { success: boolean }

// Generate code for schema
GET /api/connections/:connId/schemas/:schemaId/code?lang=javascript
Response: { success: boolean, code: string }
```

## Storage Strategy

Schema definitions will be stored in two locations:

1. **Local Storage** (file-based): For schema definitions created in the Studio
2. **Redis** (introspection): Detect existing indexes and infer schemas

### Schema Discovery

When connecting to a database, the Studio can:

1. List existing RediSearch indexes (`FT._LIST`)
2. Get index info (`FT.INFO indexName`)
3. Infer field types from index schema
4. Create local schema definition from discovered data

## Implementation Tasks

### Phase 1: Core Schema Editor

- [ ] Create SchemaDesigner page with routing
- [ ] Build SchemaList component
- [ ] Build SchemaEditor component
- [ ] Build FieldEditor modal
- [ ] Implement local schema storage
- [ ] Add field type selector with all Redis OM types

### Phase 2: Code Generation

- [ ] JavaScript code generator
- [ ] TypeScript code generator
- [ ] Copy to clipboard functionality
- [ ] Syntax highlighting (Prism.js or similar)

### Phase 3: Schema Discovery

- [ ] Connect to RediSearch and list indexes
- [ ] Introspect index schema
- [ ] Generate schema from existing index
- [ ] Sync local and remote schemas

### Phase 4: Advanced Features

- [ ] Visual schema diagram
- [ ] Schema versioning
- [ ] Export/Import schemas (JSON)
- [ ] Schema templates
- [ ] Field validation rules
- [ ] Relationships between schemas

### Phase 5: Polish

- [ ] Drag-and-drop field reordering
- [ ] Undo/Redo for schema changes
- [ ] Schema diff view
- [ ] Keyboard shortcuts

## Error Handling

| Scenario              | User Message                            | Action                     |
| --------------------- | --------------------------------------- | -------------------------- |
| Duplicate field name  | "A field with this name already exists" | Highlight field            |
| Invalid field name    | "Field names must be alphanumeric"      | Show validation error      |
| Index creation failed | "Failed to create index: {error}"       | Show details, retry option |
| Schema save failed    | "Failed to save schema"                 | Retry button               |

## Code Generation Templates

### JavaScript Template

```javascript
import { Entity, Schema } from 'redis-om';

class {{entityName}} extends Entity {}

export const {{schemaName}}Schema = new Schema({{entityName}}, {
{{#each fields}}
  {{name}}: { type: '{{type}}'{{#if sortable}}, sortable: true{{/if}} },
{{/each}}
}, {
  dataStructure: '{{dataStructure}}'
});
```

### TypeScript Template

```typescript
import { Entity, Schema } from 'redis-om';

interface {{entityName}}Data {
{{#each fields}}
  {{name}}{{#unless required}}?{{/unless}}: {{tsType}};
{{/each}}
}

class {{entityName}} extends Entity {}

export const {{schemaName}}Schema = new Schema<{{entityName}}>({{entityName}}, {
{{#each fields}}
  {{name}}: { type: '{{type}}' },
{{/each}}
});
```

## Testing Checklist

- [ ] Create new schema
- [ ] Add fields of each type
- [ ] Edit existing field
- [ ] Delete field
- [ ] Reorder fields
- [ ] Save schema
- [ ] Generate JavaScript code
- [ ] Generate TypeScript code
- [ ] Copy code to clipboard
- [ ] Delete schema
- [ ] Duplicate schema
- [ ] Create RediSearch index
- [ ] Schema discovery from existing index
