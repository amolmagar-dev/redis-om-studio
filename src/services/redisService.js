/**
 * Redis Service (Frontend)
 * 
 * Frontend service for interacting with Redis data via API.
 */

const API_BASE = '/api/redis';

/**
 * Get all keys grouped by prefix
 */
export async function getKeys(connectionId, pattern = '*') {
  const response = await fetch(`${API_BASE}/${connectionId}/keys?pattern=${encodeURIComponent(pattern)}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch keys');
  }

  return data.data;
}

/**
 * Get keys for a specific prefix
 */
export async function getKeysByPrefix(connectionId, prefix) {
  const response = await fetch(`${API_BASE}/${connectionId}/keys/${encodeURIComponent(prefix)}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch keys');
  }

  return data.data;
}

/**
 * Get documents (values) for a prefix with pagination and optional filter
 */
export async function getDocuments(connectionId, prefix, page = 1, limit = 20, filter = null) {
  let url = `${API_BASE}/${connectionId}/documents/${encodeURIComponent(prefix)}?page=${page}&limit=${limit}`;
  
  // For simple filters, use GET with query param
  if (filter && Object.keys(filter).length > 0) {
    url += `&filter=${encodeURIComponent(JSON.stringify(filter))}`;
  }
  
  const response = await fetch(url);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch documents');
  }

  return data.data;
}

/**
 * Filter documents with complex filter queries (POST)
 */
export async function filterDocuments(connectionId, prefix, filter = {}, page = 1, limit = 20) {
  const response = await fetch(
    `${API_BASE}/${connectionId}/documents/${encodeURIComponent(prefix)}/filter`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ filter, page, limit }),
    }
  );
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to filter documents');
  }

  return data.data;
}

/**
 * Get value of a specific key
 */
export async function getKeyValue(connectionId, keyName) {
  const response = await fetch(`${API_BASE}/${connectionId}/key/${encodeURIComponent(keyName)}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch key value');
  }

  return data.data;
}

/**
 * Get Redis server info
 */
export async function getServerInfo(connectionId) {
  const response = await fetch(`${API_BASE}/${connectionId}/info`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch server info');
  }

  return data.data;
}

/**
 * Get database stats
 */
export async function getStats(connectionId) {
  const response = await fetch(`${API_BASE}/${connectionId}/stats`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch stats');
  }

  return data.data;
}

/**
 * Disconnect from Redis
 */
export async function disconnect(connectionId) {
  const response = await fetch(`${API_BASE}/${connectionId}/disconnect`, {
    method: 'POST'
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to disconnect');
  }

  return true;
}

/**
 * Get schema for a prefix by analyzing documents
 */
export async function getSchema(connectionId, prefix, sampleSize = 100) {
  const response = await fetch(
    `${API_BASE}/${connectionId}/schema/${encodeURIComponent(prefix)}?sampleSize=${sampleSize}`
  );
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch schema');
  }

  return data.data;
}

/**
 * Get all Redis Search indexes
 */
export async function getIndexes(connectionId) {
  const response = await fetch(`${API_BASE}/${connectionId}/indexes`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch indexes');
  }

  return data.data;
}

/**
 * Get single index info
 */
export async function getIndexInfo(connectionId, indexName) {
  const response = await fetch(`${API_BASE}/${connectionId}/indexes/${encodeURIComponent(indexName)}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch index info');
  }

  return data.data;
}

/**
 * Create a new key
 */
export async function createKey(connectionId, key, value, type = 'auto', ttl = null) {
  const response = await fetch(`${API_BASE}/${connectionId}/key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key, value, type, ttl })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to create key');
  }

  return data.data;
}

/**
 * Update a key
 */
export async function updateKey(connectionId, key, value, type = 'auto', ttl = null) {
  const response = await fetch(`${API_BASE}/${connectionId}/key/${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value, type, ttl })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to update key');
  }

  return data.data;
}

/**
 * Delete a key
 */
export async function deleteKey(connectionId, key) {
  const response = await fetch(`${API_BASE}/${connectionId}/key/${encodeURIComponent(key)}`, {
    method: 'DELETE'
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to delete key');
  }

  return data.data;
}

/**
 * Delete multiple keys
 */
export async function deleteKeys(connectionId, keys) {
  const response = await fetch(`${API_BASE}/${connectionId}/keys/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ keys })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to delete keys');
  }

  return data.data;
}

/**
 * Delete all filtered keys matching a filter
 */
export async function deleteFilteredKeys(connectionId, prefix, filter = null) {
  const response = await fetch(`${API_BASE}/${connectionId}/keys/delete-filtered`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, filter })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to delete filtered keys');
  }

  return data.data;
}

/**
 * Clone a key
 */
export async function cloneKey(connectionId, sourceKey, targetKey) {
  const response = await fetch(`${API_BASE}/${connectionId}/key/${encodeURIComponent(sourceKey)}/clone`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetKey })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to clone key');
  }

  return data.data;
}

/**
 * Rename a key
 */
export async function renameKey(connectionId, oldKey, newKey) {
  const response = await fetch(`${API_BASE}/${connectionId}/key/${encodeURIComponent(oldKey)}/rename`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newKey })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to rename key');
  }

  return data.data;
}

export default {
  getKeys,
  getKeysByPrefix,
  getDocuments,
  filterDocuments,
  getKeyValue,
  getServerInfo,
  getStats,
  disconnect,
  getSchema,
  getIndexes,
  getIndexInfo,
  createKey,
  updateKey,
  deleteKey,
  deleteKeys,
  deleteFilteredKeys,
  cloneKey,
  renameKey
};

