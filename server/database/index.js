/**
 * SQLite Database Service
 *
 * Handles all SQLite database operations for Redis OM Studio.
 * Uses better-sqlite3 for synchronous, high-performance access.
 *
 * Database Location: ~/.redis-om-studio/redis-om-studio.db
 */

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

  /**
   * Initialize the database connection
   * Creates tables if they don't exist
   */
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

    console.log(`[Database] Initialized at ${DB_PATH}`);
    return this.db;
  }

  /**
   * Create all tables if they don't exist
   */
  migrate() {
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

    console.log("[Database] Migration complete");
  }

  // ============================================
  // CONNECTION METHODS
  // ============================================

  /**
   * Get all connections
   */
  getConnections() {
    const stmt = this.db.prepare("SELECT * FROM connections ORDER BY name");
    return stmt.all().map(this.parseConnectionRow);
  }

  /**
   * Get connection by ID
   */
  getConnectionById(id) {
    const stmt = this.db.prepare("SELECT * FROM connections WHERE id = ?");
    const row = stmt.get(id);
    return row ? this.parseConnectionRow(row) : null;
  }

  /**
   * Create a new connection
   */
  createConnection(connection) {
    const stmt = this.db.prepare(`
      INSERT INTO connections (
        id, name, host, port, username, password, database_index, 
        tls_enabled, type, color, group_name, tags
      )
      VALUES (
        @id, @name, @host, @port, @username, @password, @databaseIndex,
        @tlsEnabled, @type, @color, @groupName, @tags
      )
    `);

    stmt.run({
      id: connection.id,
      name: connection.name,
      host: connection.host || "127.0.0.1",
      port: connection.port || 6379,
      username: connection.username || null,
      password: connection.password || null,
      databaseIndex: connection.databaseIndex || 0,
      tlsEnabled: connection.tlsEnabled ? 1 : 0,
      type: connection.type || "standalone",
      color: connection.color || null,
      groupName: connection.groupName || null,
      tags: connection.tags ? JSON.stringify(connection.tags) : null,
    });

    return this.getConnectionById(connection.id);
  }

  /**
   * Update an existing connection
   */
  updateConnection(id, data) {
    const existing = this.getConnectionById(id);
    if (!existing) return null;

    const stmt = this.db.prepare(`
      UPDATE connections SET
        name = @name,
        host = @host,
        port = @port,
        username = @username,
        password = @password,
        database_index = @databaseIndex,
        tls_enabled = @tlsEnabled,
        type = @type,
        color = @color,
        group_name = @groupName,
        tags = @tags,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = @id
    `);

    stmt.run({
      id,
      name: data.name ?? existing.name,
      host: data.host ?? existing.host,
      port: data.port ?? existing.port,
      username: data.username ?? existing.username,
      password: data.password ?? existing.password,
      databaseIndex: data.databaseIndex ?? existing.databaseIndex,
      tlsEnabled: data.tlsEnabled !== undefined ? (data.tlsEnabled ? 1 : 0) : existing.tlsEnabled ? 1 : 0,
      type: data.type ?? existing.type,
      color: data.color ?? existing.color,
      groupName: data.groupName ?? existing.groupName,
      tags: data.tags ? JSON.stringify(data.tags) : existing.tags ? JSON.stringify(existing.tags) : null,
    });

    return this.getConnectionById(id);
  }

  /**
   * Delete a connection
   */
  deleteConnection(id) {
    const stmt = this.db.prepare("DELETE FROM connections WHERE id = ?");
    const result = stmt.run(id);
    return result.changes > 0;
  }

  /**
   * Update last connection time
   */
  updateLastConnection(id) {
    const stmt = this.db.prepare(`
      UPDATE connections SET last_connection_at = CURRENT_TIMESTAMP WHERE id = ?
    `);
    stmt.run(id);
  }

  /**
   * Parse connection row from database
   */
  parseConnectionRow(row) {
    return {
      id: row.id,
      name: row.name,
      host: row.host,
      port: row.port,
      username: row.username,
      password: row.password,
      databaseIndex: row.database_index,
      tlsEnabled: !!row.tls_enabled,
      tlsCa: row.tls_ca,
      tlsCert: row.tls_cert,
      tlsKey: row.tls_key,
      tlsRejectUnauthorized: !!row.tls_reject_unauthorized,
      type: row.type,
      color: row.color,
      groupName: row.group_name,
      tags: row.tags ? JSON.parse(row.tags) : [],
      lastConnectionAt: row.last_connection_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  // ============================================
  // SCHEMA METHODS
  // ============================================

  /**
   * Get all schemas for a connection
   */
  getSchemas(connectionId) {
    const stmt = this.db.prepare("SELECT * FROM schemas WHERE connection_id = ? ORDER BY name");
    return stmt.all(connectionId).map((row) => ({
      ...row,
      fields: JSON.parse(row.fields),
      connectionId: row.connection_id,
      entityName: row.entity_name,
      dataStructure: row.data_structure,
    }));
  }

  /**
   * Get schema by ID
   */
  getSchemaById(id) {
    const stmt = this.db.prepare("SELECT * FROM schemas WHERE id = ?");
    const row = stmt.get(id);
    if (!row) return null;
    return {
      ...row,
      fields: JSON.parse(row.fields),
      connectionId: row.connection_id,
      entityName: row.entity_name,
      dataStructure: row.data_structure,
    };
  }

  /**
   * Create a new schema
   */
  createSchema(schema) {
    const stmt = this.db.prepare(`
      INSERT INTO schemas (
        id, connection_id, name, entity_name, prefix, data_structure, fields, description
      )
      VALUES (
        @id, @connectionId, @name, @entityName, @prefix, @dataStructure, @fields, @description
      )
    `);

    stmt.run({
      id: schema.id,
      connectionId: schema.connectionId,
      name: schema.name,
      entityName: schema.entityName,
      prefix: schema.prefix,
      dataStructure: schema.dataStructure || "HASH",
      fields: JSON.stringify(schema.fields),
      description: schema.description || null,
    });

    return this.getSchemaById(schema.id);
  }

  /**
   * Update a schema
   */
  updateSchema(id, data) {
    const existing = this.getSchemaById(id);
    if (!existing) return null;

    const stmt = this.db.prepare(`
      UPDATE schemas SET
        name = @name,
        entity_name = @entityName,
        prefix = @prefix,
        data_structure = @dataStructure,
        fields = @fields,
        description = @description,
        version = version + 1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = @id
    `);

    stmt.run({
      id,
      name: data.name ?? existing.name,
      entityName: data.entityName ?? existing.entityName,
      prefix: data.prefix ?? existing.prefix,
      dataStructure: data.dataStructure ?? existing.dataStructure,
      fields: data.fields ? JSON.stringify(data.fields) : JSON.stringify(existing.fields),
      description: data.description ?? existing.description,
    });

    return this.getSchemaById(id);
  }

  /**
   * Delete a schema
   */
  deleteSchema(id) {
    const stmt = this.db.prepare("DELETE FROM schemas WHERE id = ?");
    const result = stmt.run(id);
    return result.changes > 0;
  }

  // ============================================
  // SAVED QUERIES METHODS
  // ============================================

  /**
   * Get all saved queries for a connection
   */
  getSavedQueries(connectionId) {
    const stmt = this.db.prepare("SELECT * FROM saved_queries WHERE connection_id = ? ORDER BY name");
    return stmt.all(connectionId).map((row) => ({
      ...row,
      queryDefinition: JSON.parse(row.query_definition),
      connectionId: row.connection_id,
      schemaId: row.schema_id,
      tags: row.tags ? JSON.parse(row.tags) : [],
    }));
  }

  /**
   * Create a saved query
   */
  createSavedQuery(query) {
    const stmt = this.db.prepare(`
      INSERT INTO saved_queries (
        id, connection_id, schema_id, name, description, query_definition, tags
      )
      VALUES (
        @id, @connectionId, @schemaId, @name, @description, @queryDefinition, @tags
      )
    `);

    stmt.run({
      id: query.id,
      connectionId: query.connectionId,
      schemaId: query.schemaId || null,
      name: query.name,
      description: query.description || null,
      queryDefinition: JSON.stringify(query.queryDefinition),
      tags: query.tags ? JSON.stringify(query.tags) : null,
    });

    return this.getSavedQueryById(query.id);
  }

  /**
   * Get saved query by ID
   */
  getSavedQueryById(id) {
    const stmt = this.db.prepare("SELECT * FROM saved_queries WHERE id = ?");
    const row = stmt.get(id);
    if (!row) return null;
    return {
      ...row,
      queryDefinition: JSON.parse(row.query_definition),
      connectionId: row.connection_id,
      schemaId: row.schema_id,
      tags: row.tags ? JSON.parse(row.tags) : [],
    };
  }

  /**
   * Delete a saved query
   */
  deleteSavedQuery(id) {
    const stmt = this.db.prepare("DELETE FROM saved_queries WHERE id = ?");
    const result = stmt.run(id);
    return result.changes > 0;
  }

  // ============================================
  // COMMAND HISTORY METHODS
  // ============================================

  /**
   * Add a command to history
   */
  addCommandHistory(connectionId, command, result, error, executionTime) {
    const stmt = this.db.prepare(`
      INSERT INTO command_history (connection_id, command, result, error, execution_time)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(connectionId, command, result ? JSON.stringify(result) : null, error || null, executionTime || null);
  }

  /**
   * Get command history for a connection
   */
  getCommandHistory(connectionId, limit = 100) {
    const stmt = this.db.prepare(`
      SELECT * FROM command_history 
      WHERE connection_id = ? 
      ORDER BY executed_at DESC 
      LIMIT ?
    `);
    return stmt.all(connectionId, limit).map((row) => ({
      ...row,
      result: row.result ? JSON.parse(row.result) : null,
      connectionId: row.connection_id,
      executionTime: row.execution_time,
      executedAt: row.executed_at,
    }));
  }

  /**
   * Clear command history for a connection
   */
  clearCommandHistory(connectionId) {
    const stmt = this.db.prepare("DELETE FROM command_history WHERE connection_id = ?");
    const result = stmt.run(connectionId);
    return result.changes;
  }

  // ============================================
  // SETTINGS METHODS
  // ============================================

  /**
   * Get a setting value
   */
  getSetting(key) {
    const stmt = this.db.prepare("SELECT value FROM settings WHERE key = ?");
    const row = stmt.get(key);
    return row ? JSON.parse(row.value) : null;
  }

  /**
   * Set a setting value
   */
  setSetting(key, value) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
    `);
    stmt.run(key, JSON.stringify(value));
  }

  /**
   * Get all settings
   */
  getAllSettings() {
    const stmt = this.db.prepare("SELECT * FROM settings");
    const rows = stmt.all();
    return rows.reduce((acc, row) => {
      acc[row.key] = JSON.parse(row.value);
      return acc;
    }, {});
  }

  /**
   * Delete a setting
   */
  deleteSetting(key) {
    const stmt = this.db.prepare("DELETE FROM settings WHERE key = ?");
    const result = stmt.run(key);
    return result.changes > 0;
  }

  // ============================================
  // SAVED SCRIPTS METHODS
  // ============================================

  /**
   * Get all saved scripts
   */
  getSavedScripts(connectionId = null) {
    if (connectionId) {
      const stmt = this.db.prepare(
        "SELECT * FROM saved_scripts WHERE connection_id = ? OR connection_id IS NULL ORDER BY name"
      );
      return stmt.all(connectionId);
    }
    const stmt = this.db.prepare("SELECT * FROM saved_scripts ORDER BY name");
    return stmt.all();
  }

  /**
   * Create a saved script
   */
  createSavedScript(script) {
    const stmt = this.db.prepare(`
      INSERT INTO saved_scripts (id, connection_id, name, description, script, tags)
      VALUES (@id, @connectionId, @name, @description, @script, @tags)
    `);

    stmt.run({
      id: script.id,
      connectionId: script.connectionId || null,
      name: script.name,
      description: script.description || null,
      script: script.script,
      tags: script.tags ? JSON.stringify(script.tags) : null,
    });
  }

  /**
   * Delete a saved script
   */
  deleteSavedScript(id) {
    const stmt = this.db.prepare("DELETE FROM saved_scripts WHERE id = ?");
    const result = stmt.run(id);
    return result.changes > 0;
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Close database connection
   */
  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log("[Database] Connection closed");
    }
  }

  /**
   * Get database stats
   */
  getStats() {
    const connections = this.db.prepare("SELECT COUNT(*) as count FROM connections").get();
    const schemas = this.db.prepare("SELECT COUNT(*) as count FROM schemas").get();
    const queries = this.db.prepare("SELECT COUNT(*) as count FROM saved_queries").get();
    const history = this.db.prepare("SELECT COUNT(*) as count FROM command_history").get();

    return {
      connections: connections.count,
      schemas: schemas.count,
      savedQueries: queries.count,
      commandHistory: history.count,
      databasePath: DB_PATH,
    };
  }
}

// Export singleton instance
export const databaseService = new DatabaseService();

// Export class for testing
export { DatabaseService };
