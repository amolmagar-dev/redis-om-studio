# 02 - Connection Management Module

## Overview

The Connection Management module is the entry point of Redis OM Studio. It allows users to manage multiple Redis database connections, test connectivity, and persist connection configurations.

## Current Status

- [x] Basic connection dashboard UI
- [x] Add connection modal (URL-based)
- [x] Connection settings modal (manual input)
- [x] Edit connection modal
- [x] Test connection functionality
- [x] Delete connection
- [ ] Persistent storage (connections lost on refresh)
- [ ] Connection status indicator
- [ ] Connection grouping/folders
- [ ] Import/Export connections
- [ ] Secure credential storage

## User Stories

1. **As a user**, I want to add a new Redis connection so I can access my database
2. **As a user**, I want to edit an existing connection to update credentials
3. **As a user**, I want to test a connection before saving to verify it works
4. **As a user**, I want to delete connections I no longer need
5. **As a user**, I want my connections to persist across sessions
6. **As a user**, I want to see which connections are currently active/connected
7. **As a user**, I want to organize connections into groups/folders
8. **As a user**, I want to duplicate an existing connection configuration
9. **As a user**, I want to export/import my connection configurations

## Component Structure

```
src/
├── pages/
│   └── ConnectionDashboard/
│       ├── ConnectionDashboard.jsx
│       └── ConnectionDashboard.css
├── components/
│   ├── ConnectionModal/
│   │   ├── ConnectionModal.jsx      # Add via URL
│   │   └── ConnectionModal.css
│   ├── ConnectionSettingsModal/
│   │   ├── ConnectionSettingsModal.jsx  # Add via form
│   │   └── ConnectionSettingsModal.css
│   ├── EditConnectionModal/
│   │   ├── EditConnectionModal.jsx
│   │   └── EditConnectionModal.css
│   └── ConnectionCard/              # New component
│       ├── ConnectionCard.jsx
│       └── ConnectionCard.css
├── services/
│   └── connectionService.js         # API calls
├── hooks/
│   └── useConnections.js           # Connection state management
└── context/
    └── ConnectionContext.jsx        # Global connection state
```

## Data Model

### Connection Object

```javascript
const connection = {
  id: string,           // Unique identifier (UUID)
  name: string,         // Display name/alias
  host: string,         // Redis host (default: 127.0.0.1)
  port: number,         // Redis port (default: 6379)
  username: string,     // Optional: Redis ACL username
  password: string,     // Optional: Redis password
  database: number,     // Optional: Redis DB index (default: 0)

  // TLS/SSL Configuration
  tls: {
    enabled: boolean,
    ca: string,         // CA certificate path
    cert: string,       // Client certificate path
    key: string,        // Client key path
    rejectUnauthorized: boolean
  },

  // SSH Tunnel Configuration (future)
  ssh: {
    enabled: boolean,
    host: string,
    port: number,
    username: string,
    privateKey: string
  },

  // Metadata
  type: string,         // 'standalone' | 'cluster' | 'sentinel'
  lastConnection: Date,
  createdAt: Date,
  updatedAt: Date,
  color: string,        // Optional: color tag
  group: string,        // Optional: folder/group name
  tags: string[]        // Optional: searchable tags
};
```

## UI Components

### 1. Connection Dashboard

**Layout:**

```
┌─────────────────────────────────────────────────────────────────┐
│ [+Add Redis database]              [Grid/List] [Search...    ] │
├─────────────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────────────┐│
│ │ □ │ Database Alias │ Host:Port │ Type │ Status │ Last │ ⋮  ││
│ ├──────────────────────────────────────────────────────────────┤│
│ │ □ │ local redis    │ 0.0.0.0:6379 │ Standalone │ 🟢 │ 2m │ ⋮││
│ │ □ │ dev-db         │ 34.93...:6379│ Standalone │ 🔴 │ 8m │ ⋮││
│ └──────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

**Features:**

- Tabular view with sortable columns
- Grid view option (card-based)
- Bulk selection with checkbox
- Context menu (edit, duplicate, delete)
- Status indicators (connected/disconnected)
- Search/filter by name, host, tags

### 2. Add Connection Modal

**Step 1: Quick Connect (URL)**

```
┌─────────────────────────────────────────────────────────────────┐
│ Add Database                                              [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Connection URL ⓘ                                              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ redis://default@127.0.0.1:6379                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  [Test Connection]              [Connection Settings] [Add DB]  │
│                                                                 │
│  ─────────────────────── Or ────────────────────────────────   │
│                                                                 │
│  Get started with Redis Cloud account                          │
│  ┌──────────┐  ┌──────────┐                                    │
│  │☁ Add DBs │  │☁ New DB  │                                    │
│  └──────────┘  └──────────┘                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Step 2: Connection Settings (Manual)**

```
┌─────────────────────────────────────────────────────────────────┐
│ Add Database                                    [← Back]   [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Database Alias *                                               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ My Redis Database                                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Host *                           Port *                        │
│  ┌────────────────────────┐      ┌──────────────────────────┐  │
│  │ 127.0.0.1              │      │ 6379                     │  │
│  └────────────────────────┘      └──────────────────────────┘  │
│                                                                 │
│  Username                         Password                      │
│  ┌────────────────────────┐      ┌──────────────────────────┐  │
│  │                        │      │ ••••••••                 │  │
│  └────────────────────────┘      └──────────────────────────┘  │
│                                                                 │
│  ▶ TLS/SSL Configuration                                       │
│  ▶ SSH Tunnel (coming soon)                                    │
│                                                                 │
│  [Test Connection]                        [Cancel] [Add Database]│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3. Connection Card (Grid View)

```
┌────────────────────────────┐
│ ●  local redis        [⋮] │
│ 🔗 0.0.0.0:6379            │
│ Standalone                 │
│                            │
│ Last: 2 months ago         │
│                            │
│ [Connect]                  │
└────────────────────────────┘
```

## API Endpoints

### Backend Routes (`server.js`)

```javascript
// Test connection (existing)
POST /api/test-connection
Body: { host, port, username, password }
Response: { success: boolean, message: string }

// Save connection
POST /api/connections
Body: ConnectionObject
Response: { success: boolean, data: ConnectionObject }

// Get all connections
GET /api/connections
Response: { success: boolean, data: ConnectionObject[] }

// Update connection
PUT /api/connections/:id
Body: Partial<ConnectionObject>
Response: { success: boolean, data: ConnectionObject }

// Delete connection
DELETE /api/connections/:id
Response: { success: boolean }

// Connect to database
POST /api/connections/:id/connect
Response: { success: boolean, connectionId: string }

// Disconnect from database
POST /api/connections/:id/disconnect
Response: { success: boolean }

// Get connection status
GET /api/connections/:id/status
Response: { success: boolean, connected: boolean, info: object }
```

## Storage Strategy

### SQLite Database (Selected Approach)

We will use SQLite for all persistent storage in Redis OM Studio. This provides:

- **Reliability**: ACID-compliant transactions
- **Performance**: Fast queries with proper indexing
- **Portability**: Single file database, easy to backup/migrate
- **No External Dependencies**: Embedded database, no separate server needed
- **Complex Queries**: SQL support for advanced filtering and reporting

#### Database Location

```
~/.redis-om-studio/
├── redis-om-studio.db    # Main SQLite database
├── redis-om-studio.db-wal # Write-ahead log (auto-created)
└── redis-om-studio.db-shm # Shared memory file (auto-created)
```

#### Database Schema

```sql
-- Connections table
CREATE TABLE connections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  host TEXT NOT NULL DEFAULT '127.0.0.1',
  port INTEGER NOT NULL DEFAULT 6379,
  username TEXT,
  password TEXT,  -- Encrypted
  database INTEGER DEFAULT 0,
  tls_enabled INTEGER DEFAULT 0,
  tls_ca TEXT,
  tls_cert TEXT,
  tls_key TEXT,
  tls_reject_unauthorized INTEGER DEFAULT 1,
  type TEXT DEFAULT 'standalone',
  color TEXT,
  group_name TEXT,
  tags TEXT,  -- JSON array
  last_connection_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Connection groups/folders
CREATE TABLE connection_groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for common queries
CREATE INDEX idx_connections_group ON connections(group_name);
CREATE INDEX idx_connections_last_connection ON connections(last_connection_at);
```

#### Why Not Other Options?

| Option               | Reason for Not Choosing                                            |
| -------------------- | ------------------------------------------------------------------ |
| File-based JSON      | No transactions, poor query performance, concurrency issues        |
| Browser LocalStorage | Not accessible from server, limited to single browser, size limits |
| PostgreSQL/MySQL     | Overkill for desktop app, requires external server                 |

## Security Considerations

1. **Password Encryption**: Encrypt passwords at rest using AES-256
2. **Environment Variables**: Support loading credentials from env vars
3. **Secure Transmission**: Always use HTTPS in production
4. **SSH Key Storage**: Store SSH keys securely with proper permissions
5. **Session Timeout**: Auto-disconnect after configurable idle time

## State Management

### useConnections Hook

```javascript
const useConnections = () => {
  const [connections, setConnections] = useState([]);
  const [activeConnection, setActiveConnection] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  return {
    connections,
    activeConnection,
    isLoading,
    error,

    // Actions
    fetchConnections,
    addConnection,
    updateConnection,
    deleteConnection,
    testConnection,
    connect,
    disconnect,
    duplicateConnection,
  };
};
```

### ConnectionContext

```javascript
const ConnectionContext = createContext();

const ConnectionProvider = ({ children }) => {
  const connectionState = useConnections();

  return <ConnectionContext.Provider value={connectionState}>{children}</ConnectionContext.Provider>;
};
```

## Implementation Tasks

### Phase 1: Core Functionality

- [ ] Create `connectionService.js` for API calls
- [ ] Set up SQLite database with better-sqlite3
- [ ] Create database schema and migrations
- [ ] Implement connection CRUD in SQLite
- [ ] Add `useConnections` hook
- [ ] Add `ConnectionContext` provider
- [ ] Update ConnectionDashboard to use context
- [ ] Persist connections across page refreshes

### Phase 2: Enhanced Features

- [ ] Add connection status indicators
- [ ] Implement grid view toggle
- [ ] Add search/filter functionality
- [ ] Add connection grouping
- [ ] Add bulk delete operation

### Phase 3: Advanced Features

- [ ] TLS/SSL configuration UI
- [ ] Import/Export connections (JSON)
- [ ] Connection duplication
- [ ] Connection templates
- [ ] SSH tunnel support

### Phase 4: Polish

- [ ] Loading states and skeletons
- [ ] Error handling improvements
- [ ] Keyboard shortcuts
- [ ] Drag-and-drop reordering
- [ ] Connection health monitoring

## Error Handling

| Scenario           | User Message                                 | Action                    |
| ------------------ | -------------------------------------------- | ------------------------- |
| Connection timeout | "Connection timed out. Check host and port." | Retry button              |
| Auth failure       | "Authentication failed. Check credentials."  | Edit connection           |
| Network error      | "Network error. Check your connection."      | Retry button              |
| Server unreachable | "Redis server unreachable."                  | Show troubleshooting tips |

## Testing Checklist

- [ ] Add new connection via URL
- [ ] Add new connection via form
- [ ] Edit existing connection
- [ ] Delete connection
- [ ] Test connection (success case)
- [ ] Test connection (failure case)
- [ ] Connections persist after refresh
- [ ] Duplicate connection
- [ ] Search connections
- [ ] Filter connections
- [ ] Grid/List view toggle
