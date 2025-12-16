# 09 - API & Backend Architecture

## Overview

The backend architecture for Redis OM Studio provides the API layer that bridges the React frontend with Redis databases. Built on Express.js with Server-Side Rendering (SSR) via Vite, it handles connection management, Redis operations, and data persistence.

## Current Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (Browser)                        │
│                              │                                  │
│                              ▼                                  │
├─────────────────────────────────────────────────────────────────┤
│                        Express Server                           │
│                              │                                  │
│                    ┌─────────┴─────────┐                       │
│                    │                   │                       │
│                    ▼                   ▼                       │
│              API Routes          SSR Handler                   │
│              /api/*             /* (Vite SSR)                  │
│                    │                                           │
│                    ▼                                           │
│              Redis Client                                      │
│              (redis, redis-om)                                 │
│                    │                                           │
│                    ▼                                           │
├─────────────────────────────────────────────────────────────────┤
│                      Redis Database(s)                          │
└─────────────────────────────────────────────────────────────────┘
```

## Proposed Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (Browser)                        │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Express Server                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Middleware Layer                                               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│  │  CORS   │ │  JSON   │ │  Auth   │ │ Logger  │              │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘              │
│                                                                 │
│  Route Layer                                                    │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ /api/connections    - Connection management            │   │
│  │ /api/schemas        - Schema operations                │   │
│  │ /api/entities       - Entity CRUD                      │   │
│  │ /api/indexes        - Index management                 │   │
│  │ /api/execute        - Raw command execution            │   │
│  │ /api/settings       - App settings                     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Service Layer                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ ConnectionService   - Manage Redis connections          │   │
│  │ SchemaService       - Schema CRUD and code generation   │   │
│  │ EntityService       - Entity operations via Redis OM    │   │
│  │ IndexService        - RediSearch index operations       │   │
│  │ CommandService      - Raw Redis command execution       │   │
│  │ DatabaseService     - SQLite database operations        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Data Layer                                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ ConnectionPool      - Manage active Redis connections   │   │
│  │ SQLiteDatabase      - SQLite persistent storage         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Redis Database(s)                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                        │
│  │  Local   │ │   Dev    │ │   Prod   │                        │
│  │  Redis   │ │  Server  │ │  Cluster │                        │
│  └──────────┘ └──────────┘ └──────────┘                        │
└─────────────────────────────────────────────────────────────────┘
```

## Directory Structure

```
server/
├── index.js                    # Server entry point
├── config/
│   ├── index.js                # Configuration loader
│   └── constants.js            # Application constants
├── middleware/
│   ├── index.js                # Middleware exports
│   ├── auth.js                 # Authentication (future)
│   ├── errorHandler.js         # Global error handling
│   ├── logger.js               # Request logging
│   └── validator.js            # Request validation
├── routes/
│   ├── index.js                # Route aggregator
│   ├── connections.js          # Connection routes
│   ├── schemas.js              # Schema routes
│   ├── entities.js             # Entity routes
│   ├── indexes.js              # Index routes
│   ├── commands.js             # Command execution routes
│   └── settings.js             # Settings routes
├── services/
│   ├── index.js                # Service exports
│   ├── connectionService.js    # Connection management
│   ├── schemaService.js        # Schema operations
│   ├── entityService.js        # Entity CRUD
│   ├── indexService.js         # Index management
│   ├── commandService.js       # Command execution
│   └── storageService.js       # Local storage
├── database/
│   ├── index.js                # Database initialization
│   ├── migrations/             # Schema migrations
│   │   └── 001_initial.js      # Initial schema
│   └── seed.js                 # Optional seed data
├── utils/
│   ├── redis.js                # Redis client utilities
│   ├── encryption.js           # Password encryption
│   └── validation.js           # Validation helpers
└── pool/
    └── connectionPool.js       # Connection pool manager
```

## API Specifications

### Response Format

All API responses follow a consistent format:

```javascript
// Success response
{
  success: true,
  data: any,                // The response data
  meta: {                   // Optional metadata
    page: number,
    totalPages: number,
    total: number,
    executionTime: number
  }
}

// Error response
{
  success: false,
  error: {
    code: string,           // Error code (e.g., 'CONNECTION_FAILED')
    message: string,        // Human-readable message
    details: any            // Additional error details
  }
}
```

### Endpoints Specification

#### Connection Routes (`/api/connections`)

```javascript
// List all connections
GET /api/connections
Response: { success: true, data: Connection[] }

// Get single connection
GET /api/connections/:id
Response: { success: true, data: Connection }

// Create connection
POST /api/connections
Body: {
  name: string,
  host: string,
  port: number,
  username?: string,
  password?: string,
  database?: number,
  tls?: TLSConfig
}
Response: { success: true, data: Connection }

// Update connection
PUT /api/connections/:id
Body: Partial<Connection>
Response: { success: true, data: Connection }

// Delete connection
DELETE /api/connections/:id
Response: { success: true }

// Test connection
POST /api/connections/test
Body: { host, port, username?, password? }
Response: { success: true, message: string }

// Connect to database
POST /api/connections/:id/connect
Response: { success: true, sessionId: string }

// Disconnect from database
POST /api/connections/:id/disconnect
Response: { success: true }

// Get connection info
GET /api/connections/:id/info
Response: { success: true, data: RedisInfo }
```

#### Schema Routes (`/api/connections/:connId/schemas`)

```javascript
// List schemas
GET /api/connections/:connId/schemas
Response: { success: true, data: Schema[] }

// Get schema
GET /api/connections/:connId/schemas/:id
Response: { success: true, data: Schema }

// Create schema
POST /api/connections/:connId/schemas
Body: SchemaDefinition
Response: { success: true, data: Schema }

// Update schema
PUT /api/connections/:connId/schemas/:id
Body: Partial<SchemaDefinition>
Response: { success: true, data: Schema }

// Delete schema
DELETE /api/connections/:connId/schemas/:id
Response: { success: true }

// Generate code
GET /api/connections/:connId/schemas/:id/code
Query: { language: 'javascript' | 'typescript' }
Response: { success: true, data: { code: string } }

// Create index for schema
POST /api/connections/:connId/schemas/:id/index
Response: { success: true, data: { indexName: string } }
```

#### Entity Routes (`/api/connections/:connId/entities`)

```javascript
// List entities (with pagination and filters)
GET /api/connections/:connId/schemas/:schemaId/entities
Query: {
  page?: number,
  limit?: number,
  sort?: string,
  order?: 'asc' | 'desc',
  filters?: string  // JSON encoded filter array
}
Response: {
  success: true,
  data: Entity[],
  meta: { page, totalPages, total }
}

// Get entity
GET /api/connections/:connId/entities/:id
Response: { success: true, data: Entity }

// Create entity
POST /api/connections/:connId/schemas/:schemaId/entities
Body: { [field]: value }
Response: { success: true, data: Entity }

// Update entity
PUT /api/connections/:connId/entities/:id
Body: { [field]: value }
Response: { success: true, data: Entity }

// Delete entity
DELETE /api/connections/:connId/entities/:id
Response: { success: true }

// Bulk delete
DELETE /api/connections/:connId/schemas/:schemaId/entities
Body: { ids: string[] }
Response: { success: true, data: { deleted: number } }

// Search entities
GET /api/connections/:connId/schemas/:schemaId/search
Query: { q: string, page?, limit? }
Response: { success: true, data: Entity[], meta: {...} }

// Export entities
GET /api/connections/:connId/schemas/:schemaId/export
Query: { format: 'json' | 'csv' }
Response: File download
```

#### Index Routes (`/api/connections/:connId/indexes`)

```javascript
// List indexes
GET /api/connections/:connId/indexes
Response: { success: true, data: IndexInfo[] }

// Get index info
GET /api/connections/:connId/indexes/:name
Response: { success: true, data: IndexInfo }

// Create index
POST /api/connections/:connId/indexes
Body: {
  name: string,
  prefix: string,
  structure: 'HASH' | 'JSON',
  fields: IndexField[]
}
Response: { success: true, data: IndexInfo }

// Drop index
DELETE /api/connections/:connId/indexes/:name
Query: { deleteDocuments?: boolean }
Response: { success: true }

// Rebuild index
POST /api/connections/:connId/indexes/:name/rebuild
Response: { success: true }

// Execute RediSearch query
POST /api/connections/:connId/indexes/:name/search
Body: { query: string, options?: SearchOptions }
Response: {
  success: true,
  data: { results: any[], total: number },
  meta: { executionTime: number }
}
```

#### Command Routes (`/api/connections/:connId/commands`)

```javascript
// Execute single command
POST /api/connections/:connId/execute
Body: { command: string, args?: string[] }
Response: {
  success: true,
  data: any,
  meta: { executionTime: number }
}

// Execute script
POST /api/connections/:connId/execute-script
Body: { script: string }
Response: {
  success: true,
  data: CommandResult[],
  meta: { totalTime: number }
}

// Get command history
GET /api/connections/:connId/history
Query: { page?, limit?, search? }
Response: { success: true, data: CommandHistory[] }

// Clear history
DELETE /api/connections/:connId/history
Response: { success: true }

// Get key suggestions
GET /api/connections/:connId/keys/suggest
Query: { pattern: string, limit?: number }
Response: { success: true, data: string[] }
```

## Services Implementation

### ConnectionService

```javascript
// server/services/connectionService.js
import { createClient } from "redis";
import { Client } from "redis-om";
import { storageService } from "./storageService.js";
import { encrypt, decrypt } from "../utils/encryption.js";

class ConnectionService {
  constructor() {
    this.activeConnections = new Map();
  }

  async getAll() {
    return storageService.getConnections();
  }

  async getById(id) {
    const connections = await this.getAll();
    return connections.find((c) => c.id === id);
  }

  async create(connectionData) {
    const connection = {
      id: crypto.randomUUID(),
      ...connectionData,
      password: connectionData.password ? encrypt(connectionData.password) : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await storageService.saveConnection(connection);
    return this.sanitize(connection);
  }

  async update(id, data) {
    const connection = await this.getById(id);
    if (!connection) throw new Error("Connection not found");

    const updated = {
      ...connection,
      ...data,
      password: data.password ? encrypt(data.password) : connection.password,
      updatedAt: new Date(),
    };
    await storageService.updateConnection(id, updated);
    return this.sanitize(updated);
  }

  async delete(id) {
    await this.disconnect(id);
    await storageService.deleteConnection(id);
  }

  async test(connectionData) {
    const client = createClient({
      url: this.buildUrl(connectionData),
      socket: { connectTimeout: 5000 },
    });

    try {
      await client.connect();
      await client.ping();
      await client.quit();
      return { success: true, message: "Connection successful" };
    } catch (error) {
      throw new Error(`Connection failed: ${error.message}`);
    }
  }

  async connect(id) {
    if (this.activeConnections.has(id)) {
      return this.activeConnections.get(id);
    }

    const connection = await this.getById(id);
    if (!connection) throw new Error("Connection not found");

    const password = connection.password ? decrypt(connection.password) : null;
    const client = createClient({
      url: this.buildUrl({ ...connection, password }),
    });

    await client.connect();

    // Create Redis OM client
    const omClient = await new Client().use(client);

    this.activeConnections.set(id, { redis: client, om: omClient });
    return this.activeConnections.get(id);
  }

  async disconnect(id) {
    if (this.activeConnections.has(id)) {
      const { redis } = this.activeConnections.get(id);
      await redis.quit();
      this.activeConnections.delete(id);
    }
  }

  getActive(id) {
    return this.activeConnections.get(id);
  }

  buildUrl({ host, port, username, password, database }) {
    let url = "redis://";
    if (username) url += `${username}:${password || ""}@`;
    else if (password) url += `:${password}@`;
    url += `${host}:${port}`;
    if (database) url += `/${database}`;
    return url;
  }

  sanitize(connection) {
    const { password, ...safe } = connection;
    return { ...safe, hasPassword: !!password };
  }
}

export const connectionService = new ConnectionService();
```

### DatabaseService (SQLite)

```javascript
// server/services/databaseService.js
import Database from "better-sqlite3";
import path from "path";
import os from "os";
import fs from "fs";

const DATA_DIR = path.join(os.homedir(), ".redis-om-studio");
const DB_PATH = path.join(DATA_DIR, "redis-om-studio.db");

class DatabaseService {
  constructor() {
    this.db = null;
  }

  init() {
    if (this.db) return this.db;

    // Ensure data directory exists
    fs.mkdirSync(DATA_DIR, { recursive: true });

    // Open database with WAL mode for better performance
    this.db = new Database(DB_PATH);
    this.db.pragma("journal_mode = WAL");
    this.db.pragma("foreign_keys = ON");

    // Run migrations
    this.migrate();

    return this.db;
  }

  migrate() {
    // Create tables if they don't exist
    this.db.exec(`
      -- Connections table
      CREATE TABLE IF NOT EXISTS connections (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        host TEXT NOT NULL DEFAULT '127.0.0.1',
        port INTEGER NOT NULL DEFAULT 6379,
        username TEXT,
        password TEXT,
        database_index INTEGER DEFAULT 0,
        tls_enabled INTEGER DEFAULT 0,
        tls_ca TEXT,
        tls_cert TEXT,
        tls_key TEXT,
        tls_reject_unauthorized INTEGER DEFAULT 1,
        type TEXT DEFAULT 'standalone',
        color TEXT,
        group_name TEXT,
        tags TEXT,
        last_connection_at TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      -- Schemas table
      CREATE TABLE IF NOT EXISTS schemas (
        id TEXT PRIMARY KEY,
        connection_id TEXT NOT NULL,
        name TEXT NOT NULL,
        entity_name TEXT NOT NULL,
        prefix TEXT NOT NULL,
        data_structure TEXT DEFAULT 'HASH',
        fields TEXT NOT NULL,
        description TEXT,
        version INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (connection_id) REFERENCES connections(id) ON DELETE CASCADE
      );

      -- Saved queries table
      CREATE TABLE IF NOT EXISTS saved_queries (
        id TEXT PRIMARY KEY,
        connection_id TEXT NOT NULL,
        schema_id TEXT,
        name TEXT NOT NULL,
        description TEXT,
        query_definition TEXT NOT NULL,
        tags TEXT,
        last_run_at TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (connection_id) REFERENCES connections(id) ON DELETE CASCADE
      );

      -- Command history table
      CREATE TABLE IF NOT EXISTS command_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        connection_id TEXT NOT NULL,
        command TEXT NOT NULL,
        result TEXT,
        error TEXT,
        execution_time INTEGER,
        executed_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (connection_id) REFERENCES connections(id) ON DELETE CASCADE
      );

      -- Saved scripts table
      CREATE TABLE IF NOT EXISTS saved_scripts (
        id TEXT PRIMARY KEY,
        connection_id TEXT,
        name TEXT NOT NULL,
        description TEXT,
        script TEXT NOT NULL,
        tags TEXT,
        last_run_at TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      -- Settings table (key-value store)
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      -- Indexes for performance
      CREATE INDEX IF NOT EXISTS idx_connections_group ON connections(group_name);
      CREATE INDEX IF NOT EXISTS idx_connections_last_connection ON connections(last_connection_at);
      CREATE INDEX IF NOT EXISTS idx_schemas_connection ON schemas(connection_id);
      CREATE INDEX IF NOT EXISTS idx_queries_connection ON saved_queries(connection_id);
      CREATE INDEX IF NOT EXISTS idx_history_connection ON command_history(connection_id);
      CREATE INDEX IF NOT EXISTS idx_history_executed ON command_history(executed_at);
    `);
  }

  // Connection methods
  getConnections() {
    const stmt = this.db.prepare("SELECT * FROM connections ORDER BY name");
    return stmt.all();
  }

  getConnectionById(id) {
    const stmt = this.db.prepare("SELECT * FROM connections WHERE id = ?");
    return stmt.get(id);
  }

  createConnection(connection) {
    const stmt = this.db.prepare(`
      INSERT INTO connections (id, name, host, port, username, password, database_index, 
        tls_enabled, type, color, group_name, tags)
      VALUES (@id, @name, @host, @port, @username, @password, @databaseIndex,
        @tlsEnabled, @type, @color, @groupName, @tags)
    `);
    stmt.run(connection);
    return this.getConnectionById(connection.id);
  }

  updateConnection(id, data) {
    const fields = Object.keys(data)
      .map((key) => `${this.toSnakeCase(key)} = @${key}`)
      .join(", ");
    const stmt = this.db.prepare(`
      UPDATE connections SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = @id
    `);
    stmt.run({ ...data, id });
    return this.getConnectionById(id);
  }

  deleteConnection(id) {
    const stmt = this.db.prepare("DELETE FROM connections WHERE id = ?");
    return stmt.run(id);
  }

  // Schema methods
  getSchemas(connectionId) {
    const stmt = this.db.prepare("SELECT * FROM schemas WHERE connection_id = ?");
    return stmt.all(connectionId).map((s) => ({
      ...s,
      fields: JSON.parse(s.fields),
    }));
  }

  createSchema(schema) {
    const stmt = this.db.prepare(`
      INSERT INTO schemas (id, connection_id, name, entity_name, prefix, data_structure, fields, description)
      VALUES (@id, @connectionId, @name, @entityName, @prefix, @dataStructure, @fields, @description)
    `);
    stmt.run({
      ...schema,
      fields: JSON.stringify(schema.fields),
    });
    return this.getSchemaById(schema.id);
  }

  getSchemaById(id) {
    const stmt = this.db.prepare("SELECT * FROM schemas WHERE id = ?");
    const schema = stmt.get(id);
    if (schema) {
      schema.fields = JSON.parse(schema.fields);
    }
    return schema;
  }

  // Command history methods
  addCommandHistory(connectionId, command, result, error, executionTime) {
    const stmt = this.db.prepare(`
      INSERT INTO command_history (connection_id, command, result, error, execution_time)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(connectionId, command, JSON.stringify(result), error, executionTime);
  }

  getCommandHistory(connectionId, limit = 100) {
    const stmt = this.db.prepare(`
      SELECT * FROM command_history 
      WHERE connection_id = ? 
      ORDER BY executed_at DESC 
      LIMIT ?
    `);
    return stmt.all(connectionId, limit);
  }

  clearCommandHistory(connectionId) {
    const stmt = this.db.prepare("DELETE FROM command_history WHERE connection_id = ?");
    return stmt.run(connectionId);
  }

  // Settings methods
  getSetting(key) {
    const stmt = this.db.prepare("SELECT value FROM settings WHERE key = ?");
    const row = stmt.get(key);
    return row ? JSON.parse(row.value) : null;
  }

  setSetting(key, value) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
    `);
    stmt.run(key, JSON.stringify(value));
  }

  getAllSettings() {
    const stmt = this.db.prepare("SELECT * FROM settings");
    const rows = stmt.all();
    return rows.reduce((acc, row) => {
      acc[row.key] = JSON.parse(row.value);
      return acc;
    }, {});
  }

  // Helper to convert camelCase to snake_case
  toSnakeCase(str) {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }

  // Close database connection
  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

export const databaseService = new DatabaseService();
```

### EntityService

```javascript
// server/services/entityService.js
import { Schema, Repository } from "redis-om";
import { connectionService } from "./connectionService.js";
import { schemaService } from "./schemaService.js";

class EntityService {
  async getRepository(connectionId, schemaId) {
    const { om } = await connectionService.connect(connectionId);
    const schemaDefinition = await schemaService.getById(connectionId, schemaId);

    // Build Redis OM schema from our definition
    const schema = this.buildSchema(schemaDefinition);
    return om.fetchRepository(schema);
  }

  buildSchema(definition) {
    class DynamicEntity extends Entity {}

    const schemaFields = {};
    for (const field of definition.fields) {
      schemaFields[field.name] = {
        type: field.type,
        sortable: field.sortable,
        // ... other options
      };
    }

    return new Schema(DynamicEntity, schemaFields, {
      dataStructure: definition.dataStructure,
      indexName: `${definition.prefix}:index`,
    });
  }

  async list(connectionId, schemaId, options = {}) {
    const { page = 1, limit = 10, sort, order, filters } = options;
    const repo = await this.getRepository(connectionId, schemaId);

    let search = repo.search();

    // Apply filters
    if (filters && filters.length > 0) {
      search = this.applyFilters(search, filters);
    }

    // Apply sorting
    if (sort) {
      search = search.sortBy(sort, order?.toUpperCase() || "ASC");
    }

    // Get total count
    const total = await search.return.count();

    // Apply pagination
    const offset = (page - 1) * limit;
    const entities = await search.page(offset, limit).return.all();

    return {
      entities,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  applyFilters(search, filters) {
    for (const filter of filters) {
      const { field, operator, value, logic } = filter;
      const method = logic === "OR" ? "or" : "and";

      switch (operator) {
        case "eq":
          search = search[method](field).equals(value);
          break;
        case "gt":
          search = search[method](field).gt(value);
          break;
        case "gte":
          search = search[method](field).gte(value);
          break;
        case "lt":
          search = search[method](field).lt(value);
          break;
        case "lte":
          search = search[method](field).lte(value);
          break;
        case "contains":
          search = search[method](field).contains(value);
          break;
        case "matches":
          search = search[method](field).matches(value);
          break;
      }
    }
    return search;
  }

  async get(connectionId, entityId) {
    // Need to determine schema from entity key
    // For now, search across all schemas
  }

  async create(connectionId, schemaId, data) {
    const repo = await this.getRepository(connectionId, schemaId);
    const entity = await repo.save(data);
    return entity;
  }

  async update(connectionId, entityId, data) {
    // Fetch and update
  }

  async delete(connectionId, entityId) {
    // Remove entity
  }

  async bulkDelete(connectionId, schemaId, ids) {
    const repo = await this.getRepository(connectionId, schemaId);
    let deleted = 0;
    for (const id of ids) {
      await repo.remove(id);
      deleted++;
    }
    return { deleted };
  }
}

export const entityService = new EntityService();
```

## Error Handling

### Custom Error Classes

```javascript
// server/utils/errors.js
export class AppError extends Error {
  constructor(message, code, statusCode = 500) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class ConnectionError extends AppError {
  constructor(message) {
    super(message, "CONNECTION_ERROR", 503);
  }
}

export class NotFoundError extends AppError {
  constructor(resource) {
    super(`${resource} not found`, "NOT_FOUND", 404);
  }
}

export class ValidationError extends AppError {
  constructor(message, details) {
    super(message, "VALIDATION_ERROR", 400);
    this.details = details;
  }
}
```

### Error Handler Middleware

```javascript
// server/middleware/errorHandler.js
export function errorHandler(err, req, res, next) {
  console.error("Error:", err);

  const statusCode = err.statusCode || 500;
  const response = {
    success: false,
    error: {
      code: err.code || "INTERNAL_ERROR",
      message: err.message || "An unexpected error occurred",
    },
  };

  if (err.details) {
    response.error.details = err.details;
  }

  // Don't expose internal errors in production
  if (process.env.NODE_ENV === "production" && statusCode === 500) {
    response.error.message = "An unexpected error occurred";
  }

  res.status(statusCode).json(response);
}
```

## Security Considerations

### Password Encryption

```javascript
// server/utils/encryption.js
import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32);
const IV_LENGTH = 16;

export function encrypt(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

export function decrypt(encrypted) {
  const [ivHex, authTagHex, encryptedText] = encrypted.split(":");

  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
```

### Input Validation

```javascript
// server/middleware/validator.js
import Joi from "joi";

export const schemas = {
  connection: Joi.object({
    name: Joi.string().required().max(100),
    host: Joi.string().required().hostname(),
    port: Joi.number().required().min(1).max(65535),
    username: Joi.string().max(100),
    password: Joi.string().max(500),
    database: Joi.number().min(0).max(15),
  }),

  command: Joi.object({
    command: Joi.string().required(),
    args: Joi.array().items(Joi.string()),
  }),
};

export function validate(schema) {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: error.details[0].message,
          details: error.details,
        },
      });
    }
    next();
  };
}
```

## Implementation Tasks

### Phase 1: Refactor Server Structure

- [ ] Create server/ directory structure
- [ ] Separate routes into individual files
- [ ] Create service layer
- [ ] Implement error handling middleware

### Phase 2: SQLite Database Setup

- [ ] Install better-sqlite3 package
- [ ] Create DatabaseService with initialization
- [ ] Design and implement database schema
- [ ] Create migration system
- [ ] Add indexes for common queries

### Phase 3: Connection Management

- [ ] Implement ConnectionService using SQLite
- [ ] Add connection CRUD operations
- [ ] Add connection persistence
- [ ] Add password encryption

### Phase 4: Entity Operations

- [ ] Implement EntityService
- [ ] Dynamic schema building
- [ ] CRUD operations
- [ ] Pagination and filtering

### Phase 5: Schema and Index Services

- [ ] Implement SchemaService
- [ ] Implement IndexService
- [ ] Code generation
- [ ] Index management

### Phase 6: Command Execution

- [ ] Implement CommandService
- [ ] Command history
- [ ] Key suggestions

### Phase 7: Security

- [ ] Input validation with Joi
- [ ] Rate limiting
- [ ] CORS configuration
- [ ] Secure headers

### Phase 8: Polish

- [ ] Logging
- [ ] Request tracking
- [ ] Performance monitoring
- [ ] API documentation (Swagger/OpenAPI)

## Testing

### API Testing with Jest

```javascript
// server/__tests__/connections.test.js
describe("Connection API", () => {
  test("POST /api/connections - creates connection", async () => {
    const response = await request(app).post("/api/connections").send({
      name: "Test Connection",
      host: "localhost",
      port: 6379,
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe("Test Connection");
  });

  test("POST /api/connections/test - tests connection", async () => {
    const response = await request(app).post("/api/connections/test").send({
      host: "localhost",
      port: 6379,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
```

## Environment Configuration

```bash
# .env.example
NODE_ENV=development
PORT=8000
ENCRYPTION_KEY=your-32-byte-encryption-key-here

# SQLite Database
# Default location: ~/.redis-om-studio/redis-om-studio.db
# Override with custom path if needed:
# DATABASE_PATH=/custom/path/to/database.db

# Logging
LOG_LEVEL=debug
LOG_FORMAT=dev

# Security
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

## Dependencies

Add these to `package.json`:

```json
{
  "dependencies": {
    "better-sqlite3": "^11.0.0",
    "express": "^5.2.1",
    "redis": "^4.7.1",
    "redis-om": "^0.4.7"
  }
}
```

### Why better-sqlite3?

- **Synchronous API**: Simpler code, no callback hell
- **Performance**: Fastest SQLite library for Node.js
- **Reliability**: Well-maintained, production-ready
- **WAL Mode**: Supports concurrent reads during writes
