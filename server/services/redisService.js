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
   * Get documents (values) for keys matching a prefix
   */
  async getDocuments(connectionId, prefix, page = 1, limit = 20) {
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

    const total = allKeys.length;

    // Paginate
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
    };
  }
}

// Export singleton instance
export const redisService = new RedisService();
export default redisService;
