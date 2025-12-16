/**
 * Connection Service
 *
 * Frontend service for interacting with the connection API.
 * All methods return promises that resolve to the API response.
 */

const API_BASE = "/api/connections";

/**
 * Fetch all connections
 */
export async function getConnections() {
  const response = await fetch(API_BASE);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || "Failed to fetch connections");
  }

  return data.data;
}

/**
 * Get a single connection by ID
 */
export async function getConnection(id) {
  const response = await fetch(`${API_BASE}/${id}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || "Failed to fetch connection");
  }

  return data.data;
}

/**
 * Create a new connection
 */
export async function createConnection(connectionData) {
  const response = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(connectionData),
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || "Failed to create connection");
  }

  return data.data;
}

/**
 * Update an existing connection
 */
export async function updateConnection(id, connectionData) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(connectionData),
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || "Failed to update connection");
  }

  return data.data;
}

/**
 * Delete a connection
 */
export async function deleteConnection(id) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: "DELETE",
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || "Failed to delete connection");
  }

  return true;
}

/**
 * Test a connection without saving
 */
export async function testConnection(connectionData) {
  const response = await fetch(`${API_BASE}/test`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      host: connectionData.host || "127.0.0.1",
      port: connectionData.port || 6379,
      username: connectionData.username,
      password: connectionData.password,
      connectionId: connectionData.connectionId || connectionData.id,
      skipPasswordIfEmpty: connectionData.skipPasswordIfEmpty,
    }),
  });

  const data = await response.json();

  return {
    success: data.success,
    message: data.message,
  };
}

/**
 * Connect to a database
 */
export async function connectToDatabase(id) {
  const response = await fetch(`${API_BASE}/${id}/connect`, {
    method: "POST",
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || "Failed to connect");
  }

  return data.data;
}

export default {
  getConnections,
  getConnection,
  createConnection,
  updateConnection,
  deleteConnection,
  testConnection,
  connectToDatabase,
};
