# 05 - Query Builder Module

## Overview

The Query Builder module provides a visual interface for constructing Redis OM queries without writing code. Users can build complex queries using drag-and-drop components, see the generated query code, and execute queries against their data.

## Inspiration

- **MongoDB Compass Aggregation Pipeline**: Visual stage-based query construction
- **Hasura GraphQL Explorer**: Interactive query builder with live preview
- **Prisma Studio**: Intuitive filter and sort interface

## Redis OM Query Capabilities

Redis OM uses RediSearch under the hood, providing:

- **Exact Match**: `where('field').equals(value)`
- **Full-Text Search**: `where('field').matches('pattern*')`
- **Numeric Ranges**: `where('field').gte(min).lte(max)`
- **Boolean Logic**: `and()`, `or()`
- **Sorting**: `sortBy('field', 'ASC')`
- **Pagination**: `page(offset, count)`
- **Geo Search**: `where('location').inRadius(...)`

## User Stories

1. **As a user**, I want to build queries visually without knowing Redis OM syntax
2. **As a user**, I want to combine multiple conditions with AND/OR logic
3. **As a user**, I want to see the generated code for my query
4. **As a user**, I want to execute queries and see results immediately
5. **As a user**, I want to save frequently used queries
6. **As a user**, I want to share queries with team members
7. **As a user**, I want to see query execution time and performance metrics
8. **As a user**, I want to export query results

## UI Components

### 1. Query Builder Main View

```
┌─────────────────────────────────────────────────────────────────┐
│ Query Builder                                                   │
├─────────────────────────────────────────────────────────────────┤
│ Schema: [Album        ▼]    [Saved Queries ▼]     [+ New Query] │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │                                                             │ │
│ │  ┌─────────────────────────────────────────────────────┐   │ │
│ │  │ WHERE                                               │   │ │
│ │  │ ┌─────────────────────────────────────────────────┐│   │ │
│ │  │ │ artist = "Pink Floyd"                      [×] ││   │ │
│ │  │ └─────────────────────────────────────────────────┘│   │ │
│ │  │                    AND                              │   │ │
│ │  │ ┌─────────────────────────────────────────────────┐│   │ │
│ │  │ │ year >= 1970                               [×] ││   │ │
│ │  │ └─────────────────────────────────────────────────┘│   │ │
│ │  │ [+ Add Condition]                                   │   │ │
│ │  └─────────────────────────────────────────────────────┘   │ │
│ │                                                             │ │
│ │  ┌─────────────────────────────────────────────────────┐   │ │
│ │  │ SORT BY                                             │   │ │
│ │  │ [year        ▼] [Ascending ▼]                      │   │ │
│ │  └─────────────────────────────────────────────────────┘   │ │
│ │                                                             │ │
│ │  ┌─────────────────────────────────────────────────────┐   │ │
│ │  │ LIMIT                                               │   │ │
│ │  │ Offset: [0    ] Count: [10   ]                     │   │ │
│ │  └─────────────────────────────────────────────────────┘   │ │
│ │                                                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ [▶ Run Query]        [💾 Save Query]        [📄 Show Code]      │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Condition Builder

```
┌─────────────────────────────────────────────────────────────────┐
│ ┌───────────────┐ ┌─────────────┐ ┌───────────────────┐        │
│ │ Field       ▼│ │ Operator  ▼│ │ Value             │   [×]  │
│ └───────────────┘ └─────────────┘ └───────────────────┘        │
└─────────────────────────────────────────────────────────────────┘

Field Types & Operators:
┌─────────────────────────────────────────────────────────────────┐
│ string:  equals | not equals | contains                        │
│ text:    matches (wildcard) | contains                         │
│ number:  = | != | < | <= | > | >= | between                    │
│ boolean: is true | is false                                    │
│ date:    before | after | between | on                         │
│ point:   within radius | in box                                │
│ array:   contains | contains all | contains any                │
└─────────────────────────────────────────────────────────────────┘
```

### 3. Condition Group (Nested Logic)

```
┌─────────────────────────────────────────────────────────────────┐
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ GROUP (OR)                                             [×]  │ │
│ │ ┌─────────────────────────────────────────────────────────┐ │ │
│ │ │ artist = "Pink Floyd"                              [×] │ │ │
│ │ └─────────────────────────────────────────────────────────┘ │ │
│ │                        OR                                   │ │
│ │ ┌─────────────────────────────────────────────────────────┐ │ │
│ │ │ artist = "Led Zeppelin"                            [×] │ │ │
│ │ └─────────────────────────────────────────────────────────┘ │ │
│ │ [+ Add to group]                                           │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                          AND                                    │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ year >= 1970                                           [×] │ │
│ └─────────────────────────────────────────────────────────────┘ │
│ [+ Add Condition] [+ Add Group]                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4. Code Preview Panel

```
┌─────────────────────────────────────────────────────────────────┐
│ Generated Code                             [JavaScript ▼] [📋] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ const results = await albumRepository                           │
│   .search()                                                     │
│   .where('artist').equals('Pink Floyd')                         │
│   .and('year').gte(1970)                                        │
│   .sortBy('year', 'ASC')                                        │
│   .page(0, 10)                                                  │
│   .return.all();                                                │
│                                                                 │
│ // Alternative: Raw RediSearch query                            │
│ // FT.SEARCH album:index "@artist:{Pink Floyd} @year:[1970 +inf]"│
│ //   SORTBY year ASC LIMIT 0 10                                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 5. Results Panel

```
┌─────────────────────────────────────────────────────────────────┐
│ Results (23 entities)                    ⏱ 12ms    [Export ▼]  │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ [Table] [JSON]                                              │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ artist      │ title                  │ year │ genres        │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ Pink Floyd  │ Meddle                 │ 1971 │ rock, prog    │ │
│ │ Pink Floyd  │ The Dark Side of Moon  │ 1973 │ rock, prog    │ │
│ │ Pink Floyd  │ Wish You Were Here     │ 1975 │ rock, prog    │ │
│ │ Pink Floyd  │ Animals                │ 1977 │ rock, prog    │ │
│ │ Pink Floyd  │ The Wall               │ 1979 │ rock          │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ Showing 1-10 of 23            [◀ Prev] Page 1 [Next ▶]         │
└─────────────────────────────────────────────────────────────────┘
```

### 6. Save Query Modal

```
┌─────────────────────────────────────────────────────────────────┐
│ Save Query                                                [×]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ Query Name *                                                    │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ 70s Pink Floyd Albums                                    │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Description                                                     │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ All Pink Floyd albums released in the 1970s              │   │
│ │                                                          │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│ Tags (comma separated)                                          │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ pink-floyd, 70s, albums                                  │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│                                        [Cancel] [Save Query]    │
└─────────────────────────────────────────────────────────────────┘
```

## Data Model

### Query Definition

```javascript
const queryDefinition = {
  id: string,
  name: string,
  description: string,
  schemaId: string,

  conditions: [
    {
      id: string,
      type: 'condition' | 'group',
      field: string,              // For condition
      operator: string,           // For condition
      value: any,                 // For condition
      children: Condition[],      // For group
      logic: 'AND' | 'OR',        // Group logic
    }
  ],

  sort: {
    field: string,
    order: 'ASC' | 'DESC'
  },

  pagination: {
    offset: number,
    count: number
  },

  // Metadata
  createdAt: Date,
  updatedAt: Date,
  lastRunAt: Date,
  tags: string[],
};
```

### Operator Definitions

```javascript
const operators = {
  string: [
    { value: "eq", label: "equals", symbol: "=" },
    { value: "ne", label: "not equals", symbol: "!=" },
    { value: "contains", label: "contains", symbol: "~" },
  ],
  text: [
    { value: "match", label: "matches", symbol: "~" },
    { value: "contains", label: "contains", symbol: "~" },
  ],
  number: [
    { value: "eq", label: "equals", symbol: "=" },
    { value: "ne", label: "not equals", symbol: "!=" },
    { value: "gt", label: "greater than", symbol: ">" },
    { value: "gte", label: "greater or equal", symbol: ">=" },
    { value: "lt", label: "less than", symbol: "<" },
    { value: "lte", label: "less or equal", symbol: "<=" },
    { value: "between", label: "between", symbol: "↔" },
  ],
  boolean: [
    { value: "true", label: "is true", symbol: "✓" },
    { value: "false", label: "is false", symbol: "✗" },
  ],
  date: [
    { value: "eq", label: "on", symbol: "=" },
    { value: "before", label: "before", symbol: "<" },
    { value: "after", label: "after", symbol: ">" },
    { value: "between", label: "between", symbol: "↔" },
  ],
  point: [
    { value: "radius", label: "within radius", symbol: "◎" },
    { value: "box", label: "in box", symbol: "□" },
  ],
};
```

## Component Structure

```
src/
├── pages/
│   └── QueryBuilder/
│       ├── QueryBuilder.jsx         # Main page
│       ├── QueryBuilder.css
│       ├── ConditionList.jsx        # List of conditions
│       ├── CodePreview.jsx          # Generated code
│       └── ResultsPanel.jsx         # Query results
├── components/
│   └── query/
│       ├── ConditionRow/
│       │   ├── ConditionRow.jsx
│       │   └── ConditionRow.css
│       ├── ConditionGroup/
│       │   ├── ConditionGroup.jsx
│       │   └── ConditionGroup.css
│       ├── OperatorSelect/
│       │   ├── OperatorSelect.jsx
│       │   └── OperatorSelect.css
│       ├── ValueInput/
│       │   ├── ValueInput.jsx       # Type-aware value input
│       │   └── ValueInput.css
│       ├── SortConfig/
│       │   ├── SortConfig.jsx
│       │   └── SortConfig.css
│       └── SaveQueryModal/
│           ├── SaveQueryModal.jsx
│           └── SaveQueryModal.css
├── hooks/
│   ├── useQueryBuilder.js
│   └── useSavedQueries.js
├── services/
│   └── queryService.js
└── utils/
    └── queryCodeGenerator.js        # Code generation
```

## API Endpoints

```javascript
// Execute query
POST /api/connections/:connId/schemas/:schemaId/query
Body: QueryDefinition
Response: {
  success: boolean,
  data: Entity[],
  total: number,
  executionTime: number
}

// Save query
POST /api/connections/:connId/queries
Body: QueryDefinition
Response: { success: boolean, data: QueryDefinition }

// Get saved queries
GET /api/connections/:connId/queries
Query: { schemaId?, tags? }
Response: { success: boolean, data: QueryDefinition[] }

// Update query
PUT /api/connections/:connId/queries/:queryId
Body: Partial<QueryDefinition>
Response: { success: boolean, data: QueryDefinition }

// Delete query
DELETE /api/connections/:connId/queries/:queryId
Response: { success: boolean }

// Get query execution history
GET /api/connections/:connId/queries/:queryId/history
Response: { success: boolean, data: ExecutionHistory[] }
```

## Query to Code Translation

### JavaScript Code Generator

```javascript
function generateQueryCode(query, schemaName) {
  const lines = [];

  lines.push(`const results = await ${schemaName}Repository`);
  lines.push("  .search()");

  // Generate conditions
  query.conditions.forEach((condition, index) => {
    const prefix = index === 0 ? "  .where" : `  .${condition.logic.toLowerCase()}`;
    lines.push(`${prefix}('${condition.field}').${generateOperator(condition)}`);
  });

  // Generate sort
  if (query.sort) {
    lines.push(`  .sortBy('${query.sort.field}', '${query.sort.order}')`);
  }

  // Generate pagination
  lines.push(`  .page(${query.pagination.offset}, ${query.pagination.count})`);
  lines.push("  .return.all();");

  return lines.join("\n");
}

function generateOperator(condition) {
  switch (condition.operator) {
    case "eq":
      return `equals('${condition.value}')`;
    case "ne":
      return `not.equals('${condition.value}')`;
    case "gt":
      return `gt(${condition.value})`;
    case "gte":
      return `gte(${condition.value})`;
    case "lt":
      return `lt(${condition.value})`;
    case "lte":
      return `lte(${condition.value})`;
    case "between":
      return `between(${condition.value[0]}, ${condition.value[1]})`;
    case "match":
      return `matches('${condition.value}')`;
    case "contains":
      return `contains('${condition.value}')`;
    // ... more operators
  }
}
```

### Raw RediSearch Query Generator

```javascript
function generateRediSearchQuery(query, indexName) {
  const conditions = query.conditions.map((c) => {
    switch (c.operator) {
      case "eq":
        return c.type === "string" ? `@${c.field}:{${escapeTag(c.value)}}` : `@${c.field}:[${c.value} ${c.value}]`;
      case "gte":
        return `@${c.field}:[${c.value} +inf]`;
      case "lte":
        return `@${c.field}:[-inf ${c.value}]`;
      case "between":
        return `@${c.field}:[${c.value[0]} ${c.value[1]}]`;
      case "match":
        return `@${c.field}:${c.value}`;
      // ... more operators
    }
  });

  const queryString = conditions.join(" ");
  let command = `FT.SEARCH ${indexName} "${queryString}"`;

  if (query.sort) {
    command += ` SORTBY ${query.sort.field} ${query.sort.order}`;
  }

  command += ` LIMIT ${query.pagination.offset} ${query.pagination.count}`;

  return command;
}
```

## Implementation Tasks

### Phase 1: Core Query Builder

- [ ] Create QueryBuilder page with routing
- [ ] Build ConditionRow component
- [ ] Build ConditionList component
- [ ] Implement field selector dropdown
- [ ] Implement operator selector (type-aware)
- [ ] Implement value input (type-aware)
- [ ] Add/remove conditions

### Phase 2: Query Execution

- [ ] Execute query API endpoint
- [ ] Results panel component
- [ ] Table view for results
- [ ] JSON view for results
- [ ] Execution time display

### Phase 3: Code Generation

- [ ] JavaScript code generator
- [ ] TypeScript code generator
- [ ] RediSearch raw query generator
- [ ] Code preview panel with syntax highlighting
- [ ] Copy to clipboard

### Phase 4: Advanced Conditions

- [ ] Condition groups (nested AND/OR)
- [ ] Drag-and-drop reordering
- [ ] Between operator (range)
- [ ] Geo radius search
- [ ] Full-text search with wildcards

### Phase 5: Query Management

- [ ] Save query modal
- [ ] List saved queries
- [ ] Load saved query
- [ ] Delete saved query
- [ ] Query tags and search

### Phase 6: Polish

- [ ] Query execution history
- [ ] Export results
- [ ] Keyboard shortcuts
- [ ] Query validation
- [ ] Performance suggestions

## Error Handling

| Scenario      | User Message                      | Action                          |
| ------------- | --------------------------------- | ------------------------------- |
| Invalid query | "Invalid query: {details}"        | Highlight problematic condition |
| Query timeout | "Query timed out after 30s"       | Suggest optimization            |
| No results    | "No entities match your query"    | Show tips for broadening query  |
| Index missing | "Index not found for this schema" | Link to Index Manager           |

## Testing Checklist

- [ ] Add single condition
- [ ] Add multiple conditions with AND
- [ ] Add multiple conditions with OR
- [ ] Add condition group
- [ ] Remove condition
- [ ] Execute query
- [ ] View results in table
- [ ] View results in JSON
- [ ] Add sort configuration
- [ ] Change pagination
- [ ] Generate JavaScript code
- [ ] Generate RediSearch query
- [ ] Copy code to clipboard
- [ ] Save query
- [ ] Load saved query
- [ ] Delete saved query
