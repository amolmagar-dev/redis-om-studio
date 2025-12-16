/**
 * Redis Service
 *
 * Manages Redis connections and provides methods for interacting with Redis.
 * Caches active connections for reuse.
 */

import { createClient } from "redis";
import { databaseService } from "../database/index.js";

class RedisService {
  constructor() {
    // Cache of active Redis connections: connectionId -> client
    this.connections = new Map();
  }

  /**
   * Get or create a Redis connection
   */
  async getConnection(connectionId) {
    // Check if we already have an active connection
    if (this.connections.has(connectionId)) {
      const client = this.connections.get(connectionId);
      if (client.isOpen) {
        return client;
      }
      // Connection closed, remove from cache
      this.connections.delete(connectionId);
    }

    // Get connection details from database
    const connConfig = databaseService.getConnectionById(connectionId);
    if (!connConfig) {
      throw new Error("Connection not found");
    }

    // Build Redis URL
    let url = "redis://";
    if (connConfig.username && connConfig.password) {
      url += `${connConfig.username}:${connConfig.password}@`;
    } else if (connConfig.password) {
      url += `:${connConfig.password}@`;
    }
    url += `${connConfig.host}:${connConfig.port}`;

    // Create client
    const client = createClient({
      url,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: (retries) => {
          if (retries > 3) return new Error("Max retries reached");
          return Math.min(retries * 100, 3000);
        },
      },
    });

    // Handle errors
    client.on("error", (err) => {
      console.error(`[Redis] Connection ${connectionId} error:`, err.message);
    });

    // Connect
    await client.connect();

    // Cache the connection
    this.connections.set(connectionId, client);

    // Update last connection time
    databaseService.updateLastConnection(connectionId);

    return client;
  }

  /**
   * Disconnect a specific connection
   */
  async disconnect(connectionId) {
    if (this.connections.has(connectionId)) {
      const client = this.connections.get(connectionId);
      await client.quit();
      this.connections.delete(connectionId);
    }
  }

  /**
   * Disconnect all connections
   */
  async disconnectAll() {
    for (const [id, client] of this.connections) {
      try {
        await client.quit();
      } catch (e) {
        // Ignore errors during shutdown
      }
    }
    this.connections.clear();
  }

  /**
   * Scan all keys matching a pattern
   */
  async scanKeys(connectionId, pattern = "*", count = 1000) {
    const client = await this.getConnection(connectionId);
    const keys = [];

    let cursor = 0;
    do {
      const result = await client.scan(cursor, {
        MATCH: pattern,
        COUNT: count,
      });
      cursor = result.cursor;
      keys.push(...result.keys);
    } while (cursor !== 0);

    return keys;
  }

  /**
   * Get keys with their types (batched for performance)
   */
  async getKeysWithTypes(connectionId, pattern = "*") {
    const client = await this.getConnection(connectionId);
    const keyNames = await this.scanKeys(connectionId, pattern);

    if (keyNames.length === 0) {
      return [];
    }

    // Get types for all keys using pipeline
    const pipeline = client.multi();
    for (const key of keyNames) {
      pipeline.type(key);
    }
    const types = await pipeline.exec();

    // Combine keys with types
    const keys = keyNames.map((key, index) => ({
      key,
      type: types[index] || "unknown",
    }));

    return keys;
  }

  /**
   * Group keys by prefix
   */
  groupKeysByPrefix(keys) {
    const groups = new Map();

    for (const keyInfo of keys) {
      // Extract prefix (everything before first :)
      const colonIndex = keyInfo.key.indexOf(":");
      const prefix = colonIndex > 0 ? keyInfo.key.substring(0, colonIndex) : keyInfo.key;

      if (!groups.has(prefix)) {
        groups.set(prefix, {
          name: prefix,
          type: keyInfo.type,
          keys: [],
          count: 0,
        });
      }

      const group = groups.get(prefix);
      group.keys.push(keyInfo);
      group.count++;
    }

    // Convert to array and calculate percentages
    const total = keys.length;
    const groupArray = Array.from(groups.values()).map((group) => ({
      name: group.name,
      type: group.type,
      count: group.count,
      percentage: total > 0 ? Math.round((group.count / total) * 100) : 0,
      keys: group.keys,
    }));

    // Sort by count descending
    groupArray.sort((a, b) => b.count - a.count);

    return {
      groups: groupArray,
      total,
    };
  }

  /**
   * Get value of a key based on its type
   */
  async getKeyValue(connectionId, keyName) {
    const client = await this.getConnection(connectionId);

    // Get key type
    const type = await client.type(keyName);

    if (type === "none") {
      return null;
    }

    let value;
    switch (type) {
      case "string":
        value = await client.get(keyName);
        // Try to parse as JSON
        try {
          value = JSON.parse(value);
        } catch {
          // Keep as string
        }
        break;

      case "hash":
        value = await client.hGetAll(keyName);
        break;

      case "list":
        value = await client.lRange(keyName, 0, -1);
        break;

      case "set":
        value = await client.sMembers(keyName);
        break;

      case "zset":
        const members = await client.zRangeWithScores(keyName, 0, -1);
        value = members.map((m) => ({ member: m.value, score: m.score }));
        break;

      case "stream":
        value = await client.xRange(keyName, "-", "+", { COUNT: 100 });
        break;

      // RedisJSON types (ReJSON-RL)
      case "ReJSON-RL":
        try {
          // Use JSON.GET command to fetch the JSON document
          const jsonValue = await client.json.get(keyName);
          value = jsonValue;
        } catch (err) {
          console.error(`[Redis] Error fetching JSON for ${keyName}:`, err.message);
          // Fallback: try to get as raw command
          try {
            const rawJson = await client.sendCommand(["JSON.GET", keyName]);
            value = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
          } catch {
            value = null;
          }
        }
        break;

      default:
        // For unknown types, try JSON.GET first (might be RedisJSON with different type name)
        try {
          const jsonValue = await client.json.get(keyName);
          if (jsonValue !== null) {
            value = jsonValue;
            break;
          }
        } catch {
          // Not a JSON type, continue
        }
        value = null;
    }

    // Get TTL
    const ttl = await client.ttl(keyName);

    return {
      key: keyName,
      type,
      value,
      ttl,
    };
  }

  /**
   * Get key info (type, TTL, memory usage)
   */
  async getKeyInfo(connectionId, keyName) {
    const client = await this.getConnection(connectionId);

    const [type, ttl, encoding] = await Promise.all([
      client.type(keyName),
      client.ttl(keyName),
      client.objectEncoding(keyName).catch(() => null),
    ]);

    // Try to get memory usage (may not be available)
    let memoryUsage = null;
    try {
      memoryUsage = await client.memoryUsage(keyName);
    } catch {
      // Memory usage command not available
    }

    return {
      key: keyName,
      type,
      ttl,
      encoding,
      memoryUsage,
    };
  }

  /**
   * Get server info
   */
  async getServerInfo(connectionId) {
    const client = await this.getConnection(connectionId);
    const info = await client.info();

    // Parse info string into object
    const sections = {};
    let currentSection = "default";

    for (const line of info.split("\n")) {
      const trimmed = line.trim();
      if (trimmed.startsWith("#")) {
        currentSection = trimmed.substring(2).toLowerCase();
        sections[currentSection] = {};
      } else if (trimmed.includes(":")) {
        const [key, value] = trimmed.split(":");
        if (!sections[currentSection]) {
          sections[currentSection] = {};
        }
        sections[currentSection][key] = value;
      }
    }

    return sections;
  }

  /**
   * Get database stats
   */
  async getStats(connectionId) {
    const client = await this.getConnection(connectionId);

    const [dbSize, info] = await Promise.all([client.dbSize(), client.info("memory")]);

    // Parse memory info
    const memoryMatch = info.match(/used_memory_human:(\S+)/);
    const usedMemory = memoryMatch ? memoryMatch[1] : "N/A";

    return {
      keyCount: dbSize,
      usedMemory,
    };
  }

  /**
   * Get all Redis Search indexes
   * Uses FT._LIST to get index names and FT.INFO for details
   */
  async getIndexes(connectionId) {
    const client = await this.getConnection(connectionId);

    try {
      // Get list of all indexes using FT._LIST
      const indexNames = await client.sendCommand(["FT._LIST"]);

      if (!indexNames || indexNames.length === 0) {
        return [];
      }

      // Get details for each index
      const indexes = [];
      for (const indexName of indexNames) {
        try {
          const info = await client.sendCommand(["FT.INFO", indexName]);

          // Parse FT.INFO response (it's an array of key-value pairs)
          const indexInfo = this.parseFtInfo(info);

          indexes.push({
            name: indexName,
            prefix: indexInfo.prefix || "",
            fields: indexInfo.fields || [],
            documents: indexInfo.numDocs || 0,
            indexDefinition: indexInfo.indexDefinition || {},
          });
        } catch (err) {
          console.warn(`[Redis] Error getting info for index ${indexName}:`, err.message);
          // Still include the index but with minimal info
          indexes.push({
            name: indexName,
            prefix: "",
            fields: [],
            documents: 0,
          });
        }
      }

      return indexes;
    } catch (err) {
      // RediSearch module might not be installed
      if (err.message.includes("unknown command") || err.message.includes("ERR unknown")) {
        console.warn("[Redis] RediSearch module not available");
        return [];
      }
      throw err;
    }
  }

  /**
   * Parse FT.INFO response into a structured object
   */
  parseFtInfo(info) {
    const result = {
      fields: [],
      numDocs: 0,
      prefix: "",
      indexDefinition: {},
    };

    if (!Array.isArray(info)) return result;

    for (let i = 0; i < info.length; i += 2) {
      const key = info[i];
      const value = info[i + 1];

      switch (key) {
        case "index_name":
          result.indexName = value;
          break;

        case "num_docs":
          result.numDocs = parseInt(value, 10) || 0;
          break;

        case "index_definition":
          // Parse index definition array
          if (Array.isArray(value)) {
            for (let j = 0; j < value.length; j += 2) {
              const defKey = value[j];
              const defValue = value[j + 1];
              result.indexDefinition[defKey] = defValue;

              // Extract prefix(es)
              if (defKey === "prefixes" && Array.isArray(defValue)) {
                result.prefix = defValue.join(", ");
              }
            }
          }
          break;

        case "attributes":
          // Parse field definitions
          if (Array.isArray(value)) {
            for (const fieldDef of value) {
              if (Array.isArray(fieldDef)) {
                // Each field is an array like ["identifier", "name", "type", "TEXT", ...]
                const fieldInfo = {};
                for (let k = 0; k < fieldDef.length; k += 2) {
                  fieldInfo[fieldDef[k]] = fieldDef[k + 1];
                }
                result.fields.push({
                  name: fieldInfo.identifier || fieldInfo.attribute || "",
                  type: fieldInfo.type || "TEXT",
                  sortable: fieldInfo.SORTABLE === true,
                  noindex: fieldInfo.NOINDEX === true,
                });
              }
            }
          }
          break;
      }
    }

    return result;
  }

  /**
   * Get single index info
   */
  async getIndexInfo(connectionId, indexName) {
    const client = await this.getConnection(connectionId);

    try {
      const info = await client.sendCommand(["FT.INFO", indexName]);
      return this.parseFtInfo(info);
    } catch (err) {
      throw new Error(`Index "${indexName}" not found or RediSearch not available`);
    }
  }

  /**
   * Get documents (values) for keys matching a prefix
   */
  async getDocuments(connectionId, prefix, page = 1, limit = 20, filter = null) {
    const client = await this.getConnection(connectionId);

    // Get all keys matching prefix
    const pattern = prefix.includes(":") ? `${prefix}*` : `${prefix}:*`;
    const allKeys = await this.scanKeys(connectionId, pattern);

    // If no keys with colon, try exact prefix match
    if (allKeys.length === 0) {
      const exactKeys = await this.scanKeys(connectionId, prefix);
      if (exactKeys.length > 0) {
        allKeys.push(...exactKeys);
      }
    }

    // If there's a filter, we need to fetch all documents and filter them
    // This is not optimal for large datasets, but works for reasonable sizes
    if (filter && Object.keys(filter).length > 0) {
      const allDocuments = [];
      for (const keyName of allKeys) {
        const doc = await this.getKeyValue(connectionId, keyName);
        if (doc && this.matchesFilter(doc, filter)) {
          allDocuments.push(doc);
        }
      }

      const total = allDocuments.length;
      const start = (page - 1) * limit;
      const end = start + limit;
      const paginatedDocs = allDocuments.slice(start, end);

      return {
        documents: paginatedDocs,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        filtered: true,
      };
    }

    // No filter - use pagination on keys
    const total = allKeys.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const pageKeys = allKeys.slice(start, end);

    // Get values for page keys
    const documents = [];
    for (const keyName of pageKeys) {
      const doc = await this.getKeyValue(connectionId, keyName);
      if (doc) {
        documents.push(doc);
      }
    }

    return {
      documents,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      filtered: false,
    };
  }

  /**
   * Create or update a key with the given value
   * Automatically detects the best storage type based on value
   */
  async setKeyValue(connectionId, keyName, value, type = "auto", ttl = null) {
    const client = await this.getConnection(connectionId);

    // Determine the type to use
    let effectiveType = type;
    if (type === "auto") {
      if (typeof value === "object" && value !== null) {
        // Use JSON for objects/arrays
        effectiveType = "json";
      } else {
        effectiveType = "string";
      }
    }

    // Set the value based on type
    switch (effectiveType) {
      case "json":
        // Use RedisJSON
        try {
          await client.json.set(keyName, "$", value);
        } catch (err) {
          // Fallback to string if JSON module not available
          await client.set(keyName, JSON.stringify(value));
        }
        break;

      case "hash":
        // Flatten object to hash fields
        if (typeof value === "object" && !Array.isArray(value)) {
          await client.del(keyName); // Clear existing hash
          const hashData = {};
          for (const [k, v] of Object.entries(value)) {
            hashData[k] = typeof v === "object" ? JSON.stringify(v) : String(v);
          }
          await client.hSet(keyName, hashData);
        } else {
          throw new Error("Hash type requires an object value");
        }
        break;

      case "string":
      default:
        const strValue = typeof value === "object" ? JSON.stringify(value) : String(value);
        await client.set(keyName, strValue);
        break;
    }

    // Set TTL if provided
    if (ttl && ttl > 0) {
      await client.expire(keyName, ttl);
    }

    return await this.getKeyValue(connectionId, keyName);
  }

  /**
   * Update a specific field in a JSON document
   */
  async updateJsonField(connectionId, keyName, path, value) {
    const client = await this.getConnection(connectionId);

    // Get key type
    const type = await client.type(keyName);

    if (type === "ReJSON-RL") {
      // Use JSON.SET with path
      const jsonPath = path.startsWith("$") ? path : `$.${path}`;
      await client.json.set(keyName, jsonPath, value);
    } else if (type === "hash") {
      // For hash, use HSET
      const strValue = typeof value === "object" ? JSON.stringify(value) : String(value);
      await client.hSet(keyName, path, strValue);
    } else {
      throw new Error(`Cannot update field in type: ${type}`);
    }

    return await this.getKeyValue(connectionId, keyName);
  }

  /**
   * Delete one or more keys
   */
  async deleteKeys(connectionId, keyNames) {
    const client = await this.getConnection(connectionId);

    const keysArray = Array.isArray(keyNames) ? keyNames : [keyNames];
    const deleted = await client.del(keysArray);

    return {
      deleted,
      keys: keysArray,
    };
  }

  /**
   * Delete all keys matching a filter for a specific prefix
   */
  async deleteFilteredKeys(connectionId, prefix, filter = null) {
    const client = await this.getConnection(connectionId);

    // Get all keys matching prefix
    const pattern = prefix.includes(":") ? `${prefix}*` : `${prefix}:*`;
    const allKeys = await this.scanKeys(connectionId, pattern);

    // If no keys with colon, try exact prefix match
    if (allKeys.length === 0) {
      const exactKeys = await this.scanKeys(connectionId, prefix);
      if (exactKeys.length > 0) {
        allKeys.push(...exactKeys);
      }
    }

    // If there's a filter, fetch all documents and filter them
    let keysToDelete = [];
    if (filter && Object.keys(filter).length > 0) {
      for (const keyName of allKeys) {
        const doc = await this.getKeyValue(connectionId, keyName);
        if (doc && this.matchesFilter(doc, filter)) {
          keysToDelete.push(keyName);
        }
      }
    } else {
      // No filter - delete all keys with this prefix
      keysToDelete = allKeys;
    }

    // Delete the keys
    let deleted = 0;
    if (keysToDelete.length > 0) {
      deleted = await client.del(keysToDelete);
    }

    return {
      deleted,
      total: keysToDelete.length,
      keys: keysToDelete,
    };
  }

  /**
   * Clone a key to a new key name
   */
  async cloneKey(connectionId, sourceKey, targetKey) {
    const client = await this.getConnection(connectionId);

    // Check if target already exists
    const exists = await client.exists(targetKey);
    if (exists) {
      throw new Error(`Target key "${targetKey}" already exists`);
    }

    // Get source value
    const source = await this.getKeyValue(connectionId, sourceKey);
    if (!source) {
      throw new Error(`Source key "${sourceKey}" not found`);
    }

    // Copy based on type
    switch (source.type) {
      case "ReJSON-RL":
        await client.json.set(targetKey, "$", source.value);
        break;

      case "hash":
        await client.hSet(targetKey, source.value);
        break;

      case "string":
        const strValue = typeof source.value === "object" ? JSON.stringify(source.value) : String(source.value);
        await client.set(targetKey, strValue);
        break;

      case "list":
        if (Array.isArray(source.value) && source.value.length > 0) {
          await client.rPush(targetKey, source.value);
        }
        break;

      case "set":
        if (Array.isArray(source.value) && source.value.length > 0) {
          await client.sAdd(targetKey, source.value);
        }
        break;

      default:
        throw new Error(`Cannot clone type: ${source.type}`);
    }

    // Copy TTL if set
    if (source.ttl > 0) {
      await client.expire(targetKey, source.ttl);
    }

    return await this.getKeyValue(connectionId, targetKey);
  }

  /**
   * Rename a key
   */
  async renameKey(connectionId, oldKey, newKey) {
    const client = await this.getConnection(connectionId);

    // Check if new key already exists
    const exists = await client.exists(newKey);
    if (exists) {
      throw new Error(`Key "${newKey}" already exists`);
    }

    await client.rename(oldKey, newKey);
    return await this.getKeyValue(connectionId, newKey);
  }

  /**
   * Set TTL for a key
   */
  async setKeyTTL(connectionId, keyName, ttl) {
    const client = await this.getConnection(connectionId);

    if (ttl <= 0) {
      // Remove TTL
      await client.persist(keyName);
    } else {
      await client.expire(keyName, ttl);
    }

    return { key: keyName, ttl };
  }

  /**
   * Check if a document matches a filter query
   * Supports MongoDB-like query syntax:
   * - { "field": "value" } - exact match
   * - { "field": { "$eq": "value" } } - explicit equality
   * - { "field": { "$ne": "value" } } - not equal
   * - { "field": { "$gt": 10 } } - greater than
   * - { "field": { "$gte": 10 } } - greater than or equal
   * - { "field": { "$lt": 10 } } - less than
   * - { "field": { "$lte": 10 } } - less than or equal
   * - { "field": { "$contains": "substring" } } - contains substring (case-insensitive)
   * - { "field": { "$startsWith": "prefix" } } - starts with (case-insensitive)
   * - { "field": { "$endsWith": "suffix" } } - ends with (case-insensitive)
   * - { "field": { "$regex": "pattern" } } - regex match
   * - { "field": { "$in": [1, 2, 3] } } - value in array
   * - { "field": { "$nin": [1, 2, 3] } } - value not in array
   * - { "field": { "$exists": true } } - field exists
   */
  matchesFilter(doc, filter) {
    // Get the document value to match against
    const docValue = doc.value;

    // If value is null/undefined, can only match $exists: false
    if (docValue === null || docValue === undefined) {
      for (const [field, condition] of Object.entries(filter)) {
        if (typeof condition === "object" && condition.$exists === false) {
          continue;
        }
        return false;
      }
      return true;
    }

    // For each filter condition
    for (const [field, condition] of Object.entries(filter)) {
      const fieldValue = this.getFieldValue(docValue, field);

      // Handle operator objects
      if (typeof condition === "object" && condition !== null && !Array.isArray(condition)) {
        for (const [operator, operand] of Object.entries(condition)) {
          if (!this.evaluateOperator(fieldValue, operator, operand)) {
            return false;
          }
        }
      } else {
        // Simple equality check
        if (!this.valuesEqual(fieldValue, condition)) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Get nested field value using dot notation
   * e.g., "user.name" -> doc.user.name
   */
  getFieldValue(obj, path) {
    if (obj === null || obj === undefined) return undefined;

    const parts = path.split(".");
    let current = obj;

    for (const part of parts) {
      if (current === null || current === undefined) return undefined;
      if (typeof current !== "object") return undefined;
      current = current[part];
    }

    return current;
  }

  /**
   * Evaluate a filter operator
   */
  evaluateOperator(fieldValue, operator, operand) {
    switch (operator) {
      case "$eq":
        return this.valuesEqual(fieldValue, operand);

      case "$ne":
        return !this.valuesEqual(fieldValue, operand);

      case "$gt":
        return fieldValue !== undefined && fieldValue > operand;

      case "$gte":
        return fieldValue !== undefined && fieldValue >= operand;

      case "$lt":
        return fieldValue !== undefined && fieldValue < operand;

      case "$lte":
        return fieldValue !== undefined && fieldValue <= operand;

      case "$contains":
        if (typeof fieldValue !== "string") return false;
        return fieldValue.toLowerCase().includes(String(operand).toLowerCase());

      case "$startsWith":
        if (typeof fieldValue !== "string") return false;
        return fieldValue.toLowerCase().startsWith(String(operand).toLowerCase());

      case "$endsWith":
        if (typeof fieldValue !== "string") return false;
        return fieldValue.toLowerCase().endsWith(String(operand).toLowerCase());

      case "$regex":
        if (typeof fieldValue !== "string") return false;
        try {
          const regex = new RegExp(operand, "i");
          return regex.test(fieldValue);
        } catch {
          return false;
        }

      case "$in":
        if (!Array.isArray(operand)) return false;
        return operand.some((item) => this.valuesEqual(fieldValue, item));

      case "$nin":
        if (!Array.isArray(operand)) return true;
        return !operand.some((item) => this.valuesEqual(fieldValue, item));

      case "$exists":
        return operand ? fieldValue !== undefined : fieldValue === undefined;

      default:
        // Unknown operator, treat as nested field match
        return false;
    }
  }

  /**
   * Compare two values for equality
   */
  valuesEqual(a, b) {
    if (a === b) return true;
    if (a === undefined || b === undefined) return false;
    if (a === null || b === null) return a === b;

    // String comparison (case-insensitive for strings)
    if (typeof a === "string" && typeof b === "string") {
      return a.toLowerCase() === b.toLowerCase();
    }

    // Number comparison (handle string numbers)
    if (typeof a === "number" || typeof b === "number") {
      const numA = Number(a);
      const numB = Number(b);
      if (!isNaN(numA) && !isNaN(numB)) {
        return numA === numB;
      }
    }

    // Array comparison
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      return a.every((item, index) => this.valuesEqual(item, b[index]));
    }

    // Object comparison
    if (typeof a === "object" && typeof b === "object") {
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      return keysA.every((key) => this.valuesEqual(a[key], b[key]));
    }

    return false;
  }

  /**
   * Analyze documents and detect schema
   * Examines all documents for a prefix and infers field types
   */
  async getSchema(connectionId, prefix, sampleSize = 100) {
    // Get documents for analysis
    const pattern = prefix.includes(":") ? `${prefix}*` : `${prefix}:*`;
    const allKeys = await this.scanKeys(connectionId, pattern);

    // If no keys with colon, try exact prefix match
    if (allKeys.length === 0) {
      const exactKeys = await this.scanKeys(connectionId, prefix);
      if (exactKeys.length > 0) {
        allKeys.push(...exactKeys);
      }
    }

    const totalCount = allKeys.length;

    // Sample documents for analysis (limit to sampleSize for performance)
    const sampleKeys = allKeys.slice(0, Math.min(sampleSize, allKeys.length));

    // Fetch all sample documents
    const documents = [];
    for (const keyName of sampleKeys) {
      const doc = await this.getKeyValue(connectionId, keyName);
      if (doc && doc.value && typeof doc.value === "object") {
        documents.push(doc.value);
      }
    }

    if (documents.length === 0) {
      return {
        prefix,
        totalCount,
        analyzedCount: 0,
        fields: [],
      };
    }

    // Analyze schema from documents
    const fieldMap = new Map(); // fieldName -> { types: Set, samples: [], count: number }

    for (const doc of documents) {
      this.analyzeObject(doc, "", fieldMap, documents.length);
    }

    // Convert to schema format
    const fields = [];
    for (const [fieldPath, fieldInfo] of fieldMap) {
      const types = Array.from(fieldInfo.types);
      const primaryType = this.determinePrimaryType(types);

      fields.push({
        name: fieldPath,
        type: primaryType,
        types: types, // All detected types
        required: fieldInfo.count === documents.length,
        count: fieldInfo.count,
        percentage: Math.round((fieldInfo.count / documents.length) * 100),
        samples: fieldInfo.samples.slice(0, 3), // Limit samples
      });
    }

    // Sort fields: required first, then by count
    fields.sort((a, b) => {
      if (a.required !== b.required) return b.required - a.required;
      return b.count - a.count;
    });

    return {
      prefix,
      totalCount,
      analyzedCount: documents.length,
      fields,
    };
  }

  /**
   * Recursively analyze an object and collect field information
   */
  analyzeObject(obj, prefix, fieldMap, totalDocs) {
    if (obj === null || obj === undefined) return;
    if (typeof obj !== "object" || Array.isArray(obj)) return;

    for (const [key, value] of Object.entries(obj)) {
      const fieldPath = prefix ? `${prefix}.${key}` : key;

      if (!fieldMap.has(fieldPath)) {
        fieldMap.set(fieldPath, {
          types: new Set(),
          samples: [],
          count: 0,
        });
      }

      const fieldInfo = fieldMap.get(fieldPath);
      const valueType = this.inferType(value);
      fieldInfo.types.add(valueType);
      fieldInfo.count++;

      // Add sample value (avoid duplicates, limit size)
      if (fieldInfo.samples.length < 5) {
        const sampleValue = this.formatSampleValue(value);
        if (!fieldInfo.samples.includes(sampleValue)) {
          fieldInfo.samples.push(sampleValue);
        }
      }

      // Recursively analyze nested objects (but not arrays)
      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        this.analyzeObject(value, fieldPath, fieldMap, totalDocs);
      }
    }
  }

  /**
   * Infer the type of a value
   */
  inferType(value) {
    if (value === null) return "null";
    if (value === undefined) return "undefined";

    if (Array.isArray(value)) return "array";

    if (typeof value === "boolean") return "boolean";
    if (typeof value === "number") {
      return Number.isInteger(value) ? "integer" : "number";
    }

    if (typeof value === "string") {
      // Check for special string types
      if (/^[0-9a-fA-F]{24}$/.test(value)) return "objectId";
      if (/^\d{4}-\d{2}-\d{2}(T|\s)/.test(value)) return "date";
      if (/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value)) return "uuid";
      if (/^https?:\/\//.test(value)) return "url";
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "email";
      return "string";
    }

    if (typeof value === "object") return "object";

    return "unknown";
  }

  /**
   * Determine the primary type from multiple detected types
   */
  determinePrimaryType(types) {
    // Priority order for type determination
    const priority = [
      "objectId",
      "uuid",
      "date",
      "email",
      "url",
      "boolean",
      "integer",
      "number",
      "array",
      "object",
      "string",
      "null",
    ];

    for (const type of priority) {
      if (types.includes(type)) return type;
    }

    return types[0] || "unknown";
  }

  /**
   * Format a value for display as a sample
   */
  formatSampleValue(value) {
    if (value === null) return "null";
    if (value === undefined) return "undefined";

    if (Array.isArray(value)) {
      if (value.length === 0) return "[]";
      // Show first item type and count
      return JSON.stringify(value.slice(0, 2));
    }

    if (typeof value === "object") {
      return JSON.stringify(value).substring(0, 50);
    }

    if (typeof value === "string") {
      return value.length > 50 ? value.substring(0, 50) + "..." : value;
    }

    return String(value);
  }
}

// Export singleton instance
export const redisService = new RedisService();
export default redisService;
