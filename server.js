import fs from "node:fs";
import path from "node:path";
import express from "express";
import { fileURLToPath } from "node:url";
import { createServer as createViteServer } from "vite";

// Import database service
import { databaseService } from "./server/database/index.js";

// Import API routes
import apiRoutes from "./server/routes/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createServer() {
  const app = express();

  // Initialize SQLite database
  databaseService.init();
  console.log("[Server] Database initialized");

  // Parse JSON bodies BEFORE routes
  app.use(express.json());

  // Mount API routes BEFORE Vite middleware
  app.use("/api", apiRoutes);

  // Legacy test-connection endpoint (for backwards compatibility)
  app.post("/api/test-connection", async (req, res) => {
    const { host, port, username, password } = req.body;

    try {
      const { createClient } = await import("redis");

      let url = "redis://";
      if (username && password) {
        url += `${username}:${password}@`;
      } else if (password) {
        url += `:${password}@`;
      }
      url += `${host}:${port}`;

      const client = createClient({
        url: url,
        socket: {
          connectTimeout: 3000,
        },
      });

      await client.connect();
      await client.quit();

      res.json({ success: true, message: "Connection successful" });
    } catch (error) {
      console.error("Redis connection error:", error);
      res.status(500).json({ success: false, message: `Connection failed: ${error.message}` });
    }
  });

  // Create Vite server
  const vite = await createViteServer({
    root: __dirname,
    server: { middlewareMode: "ssr" },
  });

  // Let Vite handle HMR and static assets
  app.use(vite.middlewares);

  // SSR handler for all other routes (must be last)
  // Using Express 5 compatible syntax
  app.use(async (req, res, next) => {
    // Skip API routes
    if (req.originalUrl.startsWith("/api")) {
      return next();
    }

    try {
      const url = req.originalUrl;
      const { render } = await vite.ssrLoadModule("/src/entry-server.jsx");
      const { html } = await render(url);
      res.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });

  // Graceful shutdown
  const shutdown = () => {
    console.log("[Server] Shutting down...");
    databaseService.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  app.listen(5173, () => {
    console.log("[Server] Running at http://localhost:5173");
  });
}

createServer();
