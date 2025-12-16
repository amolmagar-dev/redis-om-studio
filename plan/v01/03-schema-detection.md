# Phase 3: Schema Detection

## Objective

Automatically detect and display schema structure from existing Redis data.

---

## How Schema Detection Works

### For Redis OM Data

Redis OM stores schemas in a specific format:
1. Keys follow pattern: `{entityName}:{id}` (e.g., `User:01HXYZ123`)
2. Each entity has consistent field structure
3. Indexes are created with `FT.CREATE`

### Detection Strategy

1. **Group keys by prefix** (entity type)
2. **Sample data** from each group (first 10-50 keys)
3. **Analyze fields** to detect:
   - Field names
   - Data types
   - Required vs optional
   - Common patterns (email, date, ID)

---

## Tasks

### 3.1 Schema Detection Service

**File**: `server/services/schemaService.js`

```javascript
class SchemaService {
  async detectSchema(connectionId, prefix) {
    // 1. Get sample of keys matching prefix
    const sampleKeys = await this.getSampleKeys(connectionId, `${prefix}:*`, 50);
    
    // 2. Get values for all sample keys
    const sampleData = await Promise.all(
      sampleKeys.map(key => redisService.getKeyValue(connectionId, key))
    );
    
    // 3. Analyze and merge field information
    return this.analyzeFields(sampleData);
  }
  
  analyzeFields(sampleData) {
    const fieldMap = new Map();
    
    for (const doc of sampleData) {
      for (const [fieldName, value] of Object.entries(doc)) {
        const existing = fieldMap.get(fieldName) || {
          name: fieldName,
          types: new Set(),
          occurrences: 0,
          samples: []
        };
        
        existing.types.add(this.detectType(value));
        existing.occurrences++;
        if (existing.samples.length < 3) {
          existing.samples.push(value);
        }
        
        fieldMap.set(fieldName, existing);
      }
    }
    
    return Array.from(fieldMap.values()).map(field => ({
      name: field.name,
      type: this.resolveType(field.types),
      required: field.occurrences === sampleData.length,
      samples: field.samples
    }));
  }
  
  detectType(value) {
    if (value === null) return 'null';
    if (typeof value === 'boolean') return 'boolean';
    if (typeof value === 'number') return 'number';
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'object') return 'object';
    
    // String type detection
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return 'date';
    if (/^[0-9a-fA-F]{24}$/.test(value)) return 'objectId';
    if (/^[\w.-]+@[\w.-]+\.\w+$/.test(value)) return 'email';
    
    return 'string';
  }
}
```

---

### 3.2 Backend API for Schema

**File**: `server/routes/schema.js`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/redis/:connId/schema/:prefix` | Get detected schema for prefix |
| GET | `/api/redis/:connId/schemas` | Get all detected schemas |

**Response**:
```json
{
  "success": true,
  "data": {
    "prefix": "categories",
    "keyCount": 8,
    "sampleSize": 8,
    "fields": [
      {
        "name": "_id",
        "type": "objectId",
        "required": true,
        "samples": ["661f9062c3966d023d3b5618"]
      },
      {
        "name": "categoryName",
        "type": "string",
        "required": true,
        "samples": ["HSSE", "Certificates", "SMS"]
      },
      {
        "name": "isDeleted",
        "type": "boolean",
        "required": true,
        "samples": [false, false, false]
      },
      {
        "name": "isSyncedBy",
        "type": "array",
        "required": true,
        "samples": [["ObjectId('...')"]]
      },
      {
        "name": "createdAt",
        "type": "date",
        "required": true,
        "samples": ["2024-04-17T09:03:30.337+00:00"]
      },
      {
        "name": "updatedAt",
        "type": "date",
        "required": true,
        "samples": ["2025-01-15T05:49:00.936+00:00"]
      }
    ]
  }
}
```

---

### 3.3 Schema Tab Component

**File**: `src/components/database/SchemaTab/SchemaTab.jsx`

**Display**:
```
┌─────────────────────────────────────────────────────────────┐
│ Schema: categories (8 documents analyzed)                   │
├─────────────────────────────────────────────────────────────┤
│ Field Name       │ Type      │ Required │ Samples           │
├──────────────────┼───────────┼──────────┼───────────────────┤
│ _id              │ ObjectId  │ ✓        │ 661f9062c396...   │
│ categoryName     │ String    │ ✓        │ "HSSE", "SMS"     │
│ isDeleted        │ Boolean   │ ✓        │ false             │
│ isSyncedBy       │ Array     │ ✓        │ [1 items]         │
│ createdAt        │ Date      │ ✓        │ 2024-04-17...     │
│ updatedAt        │ Date      │ ✓        │ 2025-01-15...     │
└──────────────────┴───────────┴──────────┴───────────────────┘
```

**Alternative Tree View**:
```
categories
├── _id: ObjectId (required)
├── categoryName: String (required)
├── isDeleted: Boolean (required)
├── isSyncedBy: Array (required)
│   └── [0]: ObjectId
├── createdAt: Date (required)
└── updatedAt: Date (required)
```

---

### 3.4 Type Indicators

**Visual representation of types**:

| Type | Color | Icon | Example |
|------|-------|------|---------|
| String | Orange (#CE9178) | Aa | "HSSE" |
| Number | Green (#B5CEA8) | # | 42 |
| Boolean | Blue (#569CD6) | ◉ | true/false |
| Date | Light Blue (#9CDCFE) | 📅 | 2024-04-17 |
| ObjectId | Yellow (#DCDCAA) | 🔑 | 661f9062... |
| Array | Purple (#C586C0) | [ ] | [1, 2, 3] |
| Object | White (#E0E0E0) | { } | {...} |
| Null | Gray (#808080) | ∅ | null |

---

### 3.5 FT.INFO Index Detection

If RediSearch is available, also fetch index information:

```javascript
async getIndexInfo(connectionId, indexName) {
  // FT.INFO indexName
  // Returns field definitions, options, etc.
}
```

This can show:
- Indexed fields
- Text vs Tag vs Numeric
- Sortable fields
- Full-text search options

---

## UI Components

### SchemaFieldRow

```jsx
const SchemaFieldRow = ({ field }) => (
  <div className="schema-field-row">
    <span className="field-name">{field.name}</span>
    <TypeBadge type={field.type} />
    <span className="field-required">
      {field.required ? '✓ Required' : '○ Optional'}
    </span>
    <span className="field-samples">
      {field.samples.join(', ').slice(0, 50)}
    </span>
  </div>
);
```

### TypeBadge

```jsx
const TypeBadge = ({ type }) => (
  <span className={`type-badge type-${type.toLowerCase()}`}>
    {typeIcons[type]} {type}
  </span>
);
```

---

## Caching

Schema detection can be expensive. Implement caching:

1. **Cache per prefix** - Store detected schema
2. **TTL** - Expire after 5 minutes or on manual refresh
3. **Invalidate** - Clear when data changes

---

## Completion Criteria

- [ ] Schema tab shows field structure
- [ ] Types are correctly detected
- [ ] Required/optional fields indicated
- [ ] Sample values displayed
- [ ] Refresh schema functionality
- [ ] Tree view and table view options

