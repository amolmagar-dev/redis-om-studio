/**
 * Connection Routes
 *
 * Handles all connection-related API endpoints:
 * - GET    /api/connections         - List all connections
 * - GET    /api/connections/:id     - Get single connection
 * - POST   /api/connections         - Create connection
 * - PUT    /api/connections/:id     - Update connection
 * - DELETE /api/connections/:id     - Delete connection
 * - POST   /api/connections/test    - Test connection
 */

import { Router } from "express";
import { createClient } from "redis";
import { databaseService } from "../database/index.js";

const router = Router();

/**
 * Generate unique ID
 */
function generateId() {
  return `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * GET /api/connections
 * List all saved connections
 */
router.get("/", (req, res) => {
  try {
    const connections = databaseService.getConnections();

    // Don't expose passwords in list view
    const sanitized = connections.map((conn) => ({
      ...conn,
      password: undefined,
      hasPassword: !!conn.password,
    }));

    res.json({
      success: true,
      data: sanitized,
    });
  } catch (error) {
    console.error("[Connections] Error fetching connections:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch connections",
    });
  }
});

/**
 * GET /api/connections/:id
 * Get a single connection by ID
 */
router.get("/:id", (req, res) => {
  try {
    const connection = databaseService.getConnectionById(req.params.id);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: "Connection not found",
      });
    }

    // Don't expose password
    res.json({
      success: true,
      data: {
        ...connection,
        password: undefined,
        hasPassword: !!connection.password,
      },
    });
  } catch (error) {
    console.error("[Connections] Error fetching connection:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch connection",
    });
  }
});

/**
 * POST /api/connections
 * Create a new connection
 */
router.post("/", (req, res) => {
  try {
    const { name, host, port, username, password, databaseIndex, type, color, groupName, tags } = req.body;

    // Validate required fields
    if (!name || !host || !port) {
      return res.status(400).json({
        success: false,
        message: "Name, host, and port are required",
      });
    }

    const connection = databaseService.createConnection({
      id: generateId(),
      name,
      host,
      port: parseInt(port, 10),
      username: username || null,
      password: password || null,
      databaseIndex: databaseIndex || 0,
      type: type || "standalone",
      color: color || null,
      groupName: groupName || null,
      tags: tags || [],
    });

    res.status(201).json({
      success: true,
      data: {
        ...connection,
        password: undefined,
        hasPassword: !!connection.password,
      },
    });
  } catch (error) {
    console.error("[Connections] Error creating connection:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create connection",
    });
  }
});

/**
 * PUT /api/connections/:id
 * Update an existing connection
 */
router.put("/:id", (req, res) => {
  try {
    const existing = databaseService.getConnectionById(req.params.id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Connection not found",
      });
    }

    const { name, host, port, username, password, databaseIndex, type, color, groupName, tags, _passwordChanged } = req.body;

    // Handle password update logic:
    // - If _passwordChanged is explicitly false, keep existing password
    // - If _passwordChanged is true or password is provided, use new password
    // - If password is empty string and _passwordChanged is true, clear password
    let effectivePassword;
    if (_passwordChanged === false) {
      // Password wasn't changed, keep existing
      effectivePassword = existing.password;
    } else if (password !== undefined) {
      // Password was explicitly provided (could be empty string to clear it)
      effectivePassword = password || null;
    } else {
      // No password info provided, keep existing
      effectivePassword = existing.password;
    }

    const updated = databaseService.updateConnection(req.params.id, {
      name,
      host,
      port: port ? parseInt(port, 10) : undefined,
      username,
      password: effectivePassword,
      databaseIndex,
      type,
      color,
      groupName,
      tags,
    });

    res.json({
      success: true,
      data: {
        ...updated,
        password: undefined,
        hasPassword: !!updated.password,
      },
    });
  } catch (error) {
    console.error("[Connections] Error updating connection:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update connection",
    });
  }
});

/**
 * DELETE /api/connections/:id
 * Delete a connection
 */
router.delete("/:id", (req, res) => {
  try {
    const deleted = databaseService.deleteConnection(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Connection not found",
      });
    }

    res.json({
      success: true,
      message: "Connection deleted",
    });
  } catch (error) {
    console.error("[Connections] Error deleting connection:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete connection",
    });
  }
});

/**
 * POST /api/connections/test
 * Test a connection without saving it
 */
router.post("/test", async (req, res) => {
  const { host, port, username, password, connectionId, skipPasswordIfEmpty } = req.body;

  if (!host || !port) {
    return res.status(400).json({
      success: false,
      message: "Host and port are required",
    });
  }

  let client = null;
  let effectivePassword = password;
  let effectiveUsername = username;

  // If testing with an existing connection and password wasn't changed, use stored credentials
  if (connectionId && skipPasswordIfEmpty && !password) {
    const existing = databaseService.getConnectionById(connectionId);
    if (existing) {
      effectivePassword = existing.password;
      // Also use existing username if not provided
      if (!username) {
        effectiveUsername = existing.username;
      }
    }
  }

  try {
    // Build connection URL
    let url = "redis://";
    if (effectiveUsername && effectivePassword) {
      url += `${encodeURIComponent(effectiveUsername)}:${encodeURIComponent(effectivePassword)}@`;
    } else if (effectivePassword) {
      url += `:${encodeURIComponent(effectivePassword)}@`;
    } else if (effectiveUsername) {
      url += `${encodeURIComponent(effectiveUsername)}@`;
    }
    url += `${host}:${port}`;

    client = createClient({
      url,
      socket: {
        connectTimeout: 5000, // 5 second timeout
      },
    });

    await client.connect();

    // Test with PING command
    const pong = await client.ping();

    await client.quit();

    res.json({
      success: true,
      message: "Connection successful",
    });
  } catch (error) {
    console.error("[Connections] Test connection failed:", error);

    // Try to close connection if it exists
    if (client) {
      try {
        await client.quit();
      } catch (e) {
        // Ignore quit errors
      }
    }

    res.status(500).json({
      success: false,
      message: `Connection failed: ${error.message}`,
    });
  }
});

/**
 * POST /api/connections/:id/connect
 * Actually connect to a database (for active connection management)
 */
router.post("/:id/connect", async (req, res) => {
  try {
    const connection = databaseService.getConnectionById(req.params.id);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: "Connection not found",
      });
    }

    // Update last connection time
    databaseService.updateLastConnection(req.params.id);

    // For now, just return success - actual connection pooling will be added later
    res.json({
      success: true,
      message: "Connected",
      data: {
        id: connection.id,
        name: connection.name,
      },
    });
  } catch (error) {
    console.error("[Connections] Error connecting:", error);
    res.status(500).json({
      success: false,
      message: "Failed to connect",
    });
  }
});

export default router;
