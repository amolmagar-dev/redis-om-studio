# Phase 4: Basic Query (SELECT Only)

## Objective

Implement read-only query functionality. Users can filter and search data without modifying it.

---

## Query Types for V01

### Supported (Read-Only)
- ✅ SCAN with pattern matching
- ✅ Filter by field value
- ✅ Search text fields
- ✅ Sort results

### Not Supported (V02+)
- ❌ INSERT/CREATE
- ❌ UPDATE/MODIFY
- ❌ DELETE
- ❌ Aggregations
- ❌ Complex queries

---

## Query Input Methods

### 1. Pattern Filter (Simple)

In the search bar:
```
user:*        → All user keys
user:123      → Specific user
*:active:*    → Keys containing "active"
```

### 2. JSON Filter (MongoDB-style)

In the filter input:
```json
{ "isDeleted": false }
{ "categoryName": "HSSE" }
{ "createdAt": { "$gt": "2024-01-01" } }
```

### 3. Field Search

Quick filter on specific field:
```
categoryName = "HSSE"
isDeleted = false
```

---

## Query Flow

```
┌──────────────────────────────────────────────────────────────┐
│ User enters query                                             │
├──────────────────────────────────────────────────────────────┤
│                           ↓                                   │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Parse query into operations                               │ │
│ │ - Pattern matching (SCAN)                                 │ │
│ │ - Field filters                                           │ │
│ │ - Sort options                                            │ │
│ └──────────────────────────────────────────────────────────┘ │
│                           ↓                                   │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Execute on Redis                                          │ │
│ │ 1. SCAN keys matching pattern                             │ │
│ │ 2. Fetch values for matched keys                          │ │
│ │ 3. Apply field filters in-memory                          │ │
│ │ 4. Sort results                                           │ │
│ │ 5. Apply pagination                                       │ │
│ └──────────────────────────────────────────────────────────┘ │
│                           ↓                                   │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Return results to UI                                      │ │
│ │ - Documents array                                         │ │
│ │ - Total count                                             │ │
│ │ - Query stats (time, scanned)                             │ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

---

## Backend Implementation

### Query Parser

**File**: `server/services/queryParser.js`

```javascript
class QueryParser {
  parse(queryString) {
    try {
      // Try JSON parse first
      const json = JSON.parse(queryString);
      return this.parseJsonQuery(json);
    } catch {
      // Fallback to pattern
      return { type: 'pattern', pattern: queryString || '*' };
    }
  }
  
  parseJsonQuery(json) {
    const conditions = [];
    
    for (const [field, value] of Object.entries(json)) {
      if (typeof value === 'object' && value !== null) {
        // Operator query: { "$gt": 10 }
        for (const [op, val] of Object.entries(value)) {
          conditions.push({ field, operator: op, value: val });
        }
      } else {
        // Equality: { "field": "value" }
        conditions.push({ field, operator: '$eq', value });
      }
    }
    
    return { type: 'filter', conditions };
  }
}
```

### Supported Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `$eq` | Equal to | `{ "status": "active" }` |
| `$ne` | Not equal | `{ "status": { "$ne": "deleted" } }` |
| `$gt` | Greater than | `{ "count": { "$gt": 10 } }` |
| `$gte` | Greater or equal | `{ "count": { "$gte": 10 } }` |
| `$lt` | Less than | `{ "count": { "$lt": 100 } }` |
| `$lte` | Less or equal | `{ "count": { "$lte": 100 } }` |
| `$in` | In array | `{ "status": { "$in": ["a", "b"] } }` |
| `$contains` | String contains | `{ "name": { "$contains": "test" } }` |

---

### Query Executor

**File**: `server/services/queryExecutor.js`

```javascript
class QueryExecutor {
  async execute(connectionId, prefix, query, options = {}) {
    const { page = 1, limit = 20, sort } = options;
    const startTime = Date.now();
    
    // 1. Get all keys matching pattern
    const pattern = `${prefix}:*`;
    const keys = await redisService.scanAllKeys(connectionId, pattern);
    
    // 2. Fetch all values (batched for performance)
    const documents = await this.fetchDocuments(connectionId, keys);
    
    // 3. Apply filters
    let filtered = documents;
    if (query.conditions) {
      filtered = documents.filter(doc => 
        this.matchesConditions(doc, query.conditions)
      );
    }
    
    // 4. Sort
    if (sort) {
      filtered = this.sortDocuments(filtered, sort);
    }
    
    // 5. Paginate
    const total = filtered.length;
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);
    
    return {
      documents: paginated,
      total,
      page,
      limit,
      stats: {
        scanned: keys.length,
        matched: total,
        time: Date.now() - startTime
      }
    };
  }
  
  matchesConditions(doc, conditions) {
    return conditions.every(cond => {
      const value = doc[cond.field];
      switch (cond.operator) {
        case '$eq': return value === cond.value;
        case '$ne': return value !== cond.value;
        case '$gt': return value > cond.value;
        case '$gte': return value >= cond.value;
        case '$lt': return value < cond.value;
        case '$lte': return value <= cond.value;
        case '$in': return cond.value.includes(value);
        case '$contains': return String(value).includes(cond.value);
        default: return true;
      }
    });
  }
}
```

---

### API Endpoint

**File**: `server/routes/query.js`

```javascript
router.post('/api/redis/:connId/query', async (req, res) => {
  const { connId } = req.params;
  const { prefix, query, page, limit, sort } = req.body;
  
  try {
    const results = await queryExecutor.execute(connId, prefix, query, {
      page,
      limit,
      sort
    });
    
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
```

---

## Frontend Implementation

### QueryBar Component

**File**: `src/components/database/QueryBar/QueryBar.jsx`

```jsx
const QueryBar = ({ prefix, onQueryChange }) => {
  const [queryText, setQueryText] = useState('{}');
  
  const handleFind = () => {
    try {
      const query = JSON.parse(queryText);
      onQueryChange(query);
    } catch {
      // Treat as pattern
      onQueryChange({ pattern: queryText });
    }
  };
  
  const handleReset = () => {
    setQueryText('{}');
    onQueryChange({});
  };
  
  return (
    <div className="query-bar">
      <div className="filter-input">
        <span className="filter-icon">⊕</span>
        <input 
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="{ }"
        />
      </div>
      <button onClick={handleReset}>Reset</button>
      <button className="btn-primary" onClick={handleFind}>Find</button>
    </div>
  );
};
```

### Query Results Hook

**File**: `src/hooks/useQuery.js`

```javascript
export function useQuery(connectionId, prefix) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  
  const executeQuery = async (query, options = {}) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/redis/${connectionId}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prefix,
          query,
          page: options.page || page,
          limit: options.limit || 20
        })
      });
      
      const data = await response.json();
      setResults(data.data.documents);
      setStats(data.data.stats);
    } catch (error) {
      console.error('Query failed:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return {
    results,
    loading,
    stats,
    page,
    setPage,
    executeQuery
  };
}
```

---

## Query Stats Display

Show query performance information:

```
Results: 8 documents | Scanned: 326 keys | Time: 45ms
```

---

## Explain Feature (V01 Basic)

Show how the query will be executed:

```
Query Plan:
1. SCAN keys matching pattern: categories:*
2. Fetch 326 documents
3. Apply filter: { isDeleted: false }
4. Return 8 matching documents
```

---

## Completion Criteria

- [ ] Filter input accepts JSON or pattern
- [ ] Find button executes query
- [ ] Results update based on query
- [ ] Pagination works with filtered results
- [ ] Query stats displayed
- [ ] Reset clears filters
- [ ] Error messages for invalid queries

