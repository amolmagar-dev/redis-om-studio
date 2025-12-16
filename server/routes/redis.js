/**
 * Redis Routes
 * 
 * API endpoints for interacting with Redis data:
 * - GET /api/redis/:connId/keys - Get all keys grouped by prefix
 * - GET /api/redis/:connId/keys/:prefix - Get keys for a specific prefix
 * - GET /api/redis/:connId/key/:keyName - Get value of a specific key
 * - GET /api/redis/:connId/key/:keyName/info - Get key metadata
 * - GET /api/redis/:connId/info - Get server info
 * - GET /api/redis/:connId/stats - Get database stats
 * - GET /api/redis/:connId/documents/:prefix - Get documents for a prefix
 */

import { Router } from 'express';
import { redisService } from '../services/redisService.js';

const router = Router();

/**
 * GET /api/redis/:connId/keys
 * Get all keys grouped by prefix
 */
router.get('/:connId/keys', async (req, res) => {
  const { connId } = req.params;
  const { pattern = '*' } = req.query;

  try {
    const keys = await redisService.getKeysWithTypes(connId, pattern);
    const grouped = redisService.groupKeysByPrefix(keys);

    res.json({
      success: true,
      data: grouped
    });
  } catch (error) {
    console.error('[Redis] Error getting keys:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get keys'
    });
  }
});

/**
 * GET /api/redis/:connId/keys/:prefix
 * Get keys for a specific prefix
 */
router.get('/:connId/keys/:prefix', async (req, res) => {
  const { connId, prefix } = req.params;

  try {
    const pattern = `${prefix}:*`;
    const keys = await redisService.getKeysWithTypes(connId, pattern);

    res.json({
      success: true,
      data: {
        prefix,
        keys,
        count: keys.length
      }
    });
  } catch (error) {
    console.error('[Redis] Error getting keys for prefix:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get keys'
    });
  }
});

/**
 * GET /api/redis/:connId/documents/:prefix
 * Get documents (values) for a prefix with pagination and optional filter
 */
router.get('/:connId/documents/:prefix', async (req, res) => {
  const { connId, prefix } = req.params;
  const { page = 1, limit = 20, filter } = req.query;

  try {
    // Parse filter if provided as JSON string
    let parsedFilter = null;
    if (filter) {
      try {
        parsedFilter = JSON.parse(filter);
        // Validate filter is an object
        if (typeof parsedFilter !== 'object' || Array.isArray(parsedFilter)) {
          throw new Error('Filter must be a JSON object');
        }
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: `Invalid filter format: ${e.message}`
        });
      }
    }

    const result = await redisService.getDocuments(
      connId, 
      prefix, 
      parseInt(page), 
      parseInt(limit),
      parsedFilter
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error getting documents:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get documents'
    });
  }
});

/**
 * POST /api/redis/:connId/documents/:prefix/filter
 * Get filtered documents with complex filter queries
 */
router.post('/:connId/documents/:prefix/filter', async (req, res) => {
  const { connId, prefix } = req.params;
  const { page = 1, limit = 20, filter = {} } = req.body;

  try {
    // Validate filter is an object
    if (typeof filter !== 'object' || Array.isArray(filter)) {
      return res.status(400).json({
        success: false,
        message: 'Filter must be a JSON object'
      });
    }

    const result = await redisService.getDocuments(
      connId, 
      prefix, 
      parseInt(page), 
      parseInt(limit),
      filter
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error filtering documents:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to filter documents'
    });
  }
});

/**
 * GET /api/redis/:connId/schema/:prefix
 * Get detected schema for a prefix by analyzing documents
 */
router.get('/:connId/schema/:prefix', async (req, res) => {
  const { connId, prefix } = req.params;
  const { sampleSize = 100 } = req.query;

  try {
    const schema = await redisService.getSchema(
      connId,
      prefix,
      parseInt(sampleSize)
    );

    res.json({
      success: true,
      data: schema
    });
  } catch (error) {
    console.error('[Redis] Error getting schema:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get schema'
    });
  }
});

/**
 * GET /api/redis/:connId/key/:keyName
 * Get value of a specific key
 * Note: keyName should be URL encoded
 */
router.get('/:connId/key/:keyName', async (req, res) => {
  const { connId, keyName } = req.params;

  try {
    const decodedKey = decodeURIComponent(keyName);
    const keyData = await redisService.getKeyValue(connId, decodedKey);

    if (!keyData) {
      return res.status(404).json({
        success: false,
        message: 'Key not found'
      });
    }

    res.json({
      success: true,
      data: keyData
    });
  } catch (error) {
    console.error('[Redis] Error getting key value:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get key value'
    });
  }
});

/**
 * GET /api/redis/:connId/info
 * Get Redis server info
 */
router.get('/:connId/info', async (req, res) => {
  const { connId } = req.params;

  try {
    const info = await redisService.getServerInfo(connId);

    res.json({
      success: true,
      data: info
    });
  } catch (error) {
    console.error('[Redis] Error getting server info:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get server info'
    });
  }
});

/**
 * GET /api/redis/:connId/stats
 * Get database stats
 */
router.get('/:connId/stats', async (req, res) => {
  const { connId } = req.params;

  try {
    const stats = await redisService.getStats(connId);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('[Redis] Error getting stats:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get stats'
    });
  }
});

/**
 * GET /api/redis/:connId/indexes
 * Get all Redis Search indexes
 */
router.get('/:connId/indexes', async (req, res) => {
  const { connId } = req.params;

  try {
    const indexes = await redisService.getIndexes(connId);

    res.json({
      success: true,
      data: indexes
    });
  } catch (error) {
    console.error('[Redis] Error getting indexes:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get indexes'
    });
  }
});

/**
 * GET /api/redis/:connId/indexes/:indexName
 * Get single index info
 */
router.get('/:connId/indexes/:indexName', async (req, res) => {
  const { connId, indexName } = req.params;

  try {
    const indexInfo = await redisService.getIndexInfo(connId, decodeURIComponent(indexName));

    res.json({
      success: true,
      data: indexInfo
    });
  } catch (error) {
    console.error('[Redis] Error getting index info:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get index info'
    });
  }
});

/**
 * POST /api/redis/:connId/disconnect
 * Disconnect from Redis
 */
router.post('/:connId/disconnect', async (req, res) => {
  const { connId } = req.params;

  try {
    await redisService.disconnect(connId);

    res.json({
      success: true,
      message: 'Disconnected'
    });
  } catch (error) {
    console.error('[Redis] Error disconnecting:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to disconnect'
    });
  }
});

/**
 * POST /api/redis/:connId/key
 * Create or update a key
 */
router.post('/:connId/key', async (req, res) => {
  const { connId } = req.params;
  const { key, value, type = 'auto', ttl } = req.body;

  if (!key) {
    return res.status(400).json({
      success: false,
      message: 'Key name is required'
    });
  }

  try {
    const result = await redisService.setKeyValue(connId, key, value, type, ttl);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error setting key:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to set key'
    });
  }
});

/**
 * PUT /api/redis/:connId/key/:keyName
 * Update a key value
 */
router.put('/:connId/key/:keyName', async (req, res) => {
  const { connId, keyName } = req.params;
  const { value, type = 'auto', ttl } = req.body;

  try {
    const decodedKey = decodeURIComponent(keyName);
    const result = await redisService.setKeyValue(connId, decodedKey, value, type, ttl);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error updating key:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update key'
    });
  }
});

/**
 * DELETE /api/redis/:connId/key/:keyName
 * Delete a key
 */
router.delete('/:connId/key/:keyName', async (req, res) => {
  const { connId, keyName } = req.params;

  try {
    const decodedKey = decodeURIComponent(keyName);
    const result = await redisService.deleteKeys(connId, decodedKey);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error deleting key:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete key'
    });
  }
});

/**
 * POST /api/redis/:connId/keys/delete
 * Delete multiple keys
 */
router.post('/:connId/keys/delete', async (req, res) => {
  const { connId } = req.params;
  const { keys } = req.body;

  if (!keys || !Array.isArray(keys) || keys.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Keys array is required'
    });
  }

  try {
    const result = await redisService.deleteKeys(connId, keys);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error deleting keys:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete keys'
    });
  }
});

/**
 * POST /api/redis/:connId/keys/delete-filtered
 * Delete all keys matching a filter for a specific prefix
 */
router.post('/:connId/keys/delete-filtered', async (req, res) => {
  const { connId } = req.params;
  const { prefix, filter } = req.body;

  if (!prefix) {
    return res.status(400).json({
      success: false,
      message: 'Prefix is required'
    });
  }

  try {
    const result = await redisService.deleteFilteredKeys(connId, prefix, filter);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error deleting filtered keys:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete filtered keys'
    });
  }
});

/**
 * POST /api/redis/:connId/key/:keyName/clone
 * Clone a key
 */
router.post('/:connId/key/:keyName/clone', async (req, res) => {
  const { connId, keyName } = req.params;
  const { targetKey } = req.body;

  if (!targetKey) {
    return res.status(400).json({
      success: false,
      message: 'Target key name is required'
    });
  }

  try {
    const decodedKey = decodeURIComponent(keyName);
    const result = await redisService.cloneKey(connId, decodedKey, targetKey);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error cloning key:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to clone key'
    });
  }
});

/**
 * POST /api/redis/:connId/key/:keyName/rename
 * Rename a key
 */
router.post('/:connId/key/:keyName/rename', async (req, res) => {
  const { connId, keyName } = req.params;
  const { newKey } = req.body;

  if (!newKey) {
    return res.status(400).json({
      success: false,
      message: 'New key name is required'
    });
  }

  try {
    const decodedKey = decodeURIComponent(keyName);
    const result = await redisService.renameKey(connId, decodedKey, newKey);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Redis] Error renaming key:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to rename key'
    });
  }
});

export default router;

