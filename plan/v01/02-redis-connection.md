# Phase 2: Connect to Redis

## Objective

Replace mock data with real Redis data. Make the connection work when clicking on database alias.

---

## Tasks

### 2.1 Click Handler on Database Alias

**File**: `src/pages/ConnectionDashboard.jsx`

**Changes**:
- Add click handler on `<span className="db-alias">`
- On click:
  1. Call connection test API
  2. If success → navigate to `/database/:connectionId`
  3. If fail → show error toast

```jsx
const handleDatabaseClick = async (connection) => {
  setConnecting(connection.id);
  const result = await testConnection(connection);
  if (result.success) {
    navigate(`/database/${connection.id}`);
  } else {
    setToast({ type: 'error', message: result.message });
  }
  setConnecting(null);
};
```

---

### 2.2 Redis Client Service

**File**: `server/services/redisService.js`

**Features**:
- Connect to Redis instance
- Cache active connections
- Handle connection pooling
- Timeout handling

```javascript
class RedisService {
  constructor() {
    this.connections = new Map();
  }
  
  async connect(connectionConfig) {
    const { host, port, username, password } = connectionConfig;
    // Create and cache connection
  }
  
  async getKeys(connectionId, pattern = '*') {
    // SCAN keys matching pattern
  }
  
  async getKeyValue(connectionId, key) {
    // GET key value based on type
  }
  
  async getKeyInfo(connectionId, key) {
    // TYPE, TTL, MEMORY USAGE
  }
}
```

---

### 2.3 Backend API Routes

**File**: `server/routes/redis.js`

**Endpoints**:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/redis/:connId/keys` | Scan keys with pattern |
| GET | `/api/redis/:connId/key/:keyName` | Get key value |
| GET | `/api/redis/:connId/key/:keyName/info` | Get key metadata |
| GET | `/api/redis/:connId/info` | Get server info |

---

### 2.4 Frontend API Service

**File**: `src/services/redisService.js`

```javascript
export const redisService = {
  async getKeys(connectionId, pattern = '*') {
    const response = await fetch(`/api/redis/${connectionId}/keys?pattern=${pattern}`);
    return response.json();
  },
  
  async getKeyValue(connectionId, key) {
    const response = await fetch(`/api/redis/${connectionId}/key/${encodeURIComponent(key)}`);
    return response.json();
  },
  
  async getKeyInfo(connectionId, key) {
    const response = await fetch(`/api/redis/${connectionId}/key/${encodeURIComponent(key)}/info`);
    return response.json();
  }
};
```

---

### 2.5 Update KeysBrowser Component

**Changes**:
- Fetch real keys on mount
- Loading state
- Error handling
- Refresh functionality

```jsx
const KeysBrowser = ({ connectionId }) => {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    fetchKeys();
  }, [connectionId]);
  
  const fetchKeys = async () => {
    setLoading(true);
    try {
      const data = await redisService.getKeys(connectionId);
      setKeys(groupKeysByPrefix(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  // Group keys by prefix (e.g., "user:*" -> "user")
  const groupKeysByPrefix = (keys) => {
    // Implementation
  };
};
```

---

### 2.6 Update DataView Component

**Changes**:
- Fetch key data when key is selected
- Handle different Redis data types:
  - String → Display as text
  - Hash → Display as JSON object
  - List → Display as array
  - Set → Display as array
  - ZSet → Display as array with scores
  - JSON → Display as formatted JSON

---

## API Response Formats

### GET /api/redis/:connId/keys

```json
{
  "success": true,
  "data": {
    "keys": [
      { "key": "user:1", "type": "hash", "ttl": -1 },
      { "key": "user:2", "type": "hash", "ttl": -1 },
      { "key": "session:abc123", "type": "string", "ttl": 3600 }
    ],
    "cursor": "0",
    "total": 326
  }
}
```

### GET /api/redis/:connId/key/:keyName

```json
{
  "success": true,
  "data": {
    "key": "user:1",
    "type": "hash",
    "value": {
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-15T10:00:00Z"
    },
    "ttl": -1,
    "size": 256
  }
}
```

---

## Error Handling

| Error | Response | UI Action |
|-------|----------|-----------|
| Connection failed | 503 | Show error toast, offer retry |
| Key not found | 404 | Show "Key not found" message |
| Timeout | 504 | Show timeout message, offer retry |
| Auth failed | 401 | Navigate back, show auth error |

---

## Loading States

- Keys list: Skeleton loader with pulsing rows
- Key value: Skeleton loader in content panel
- Actions: Disable buttons, show spinner

---

## Completion Criteria

- [ ] Click database alias → connects and navigates
- [ ] Keys list loads from Redis
- [ ] Key selection shows data in content panel
- [ ] Error states handled gracefully
- [ ] Loading states visible during fetch

