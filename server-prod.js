import fs from "node:fs";
import path from "node:path";
import express from "express";
import { fileURLToPath } from "node:url";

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

  // Mount API routes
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

  // Serve static assets from dist/client
  // Note: Vite build output structure is typically dist/client for client assets
  // but looking at the build output from the user's previous run:
  // dist/index.html
  // dist/assets/...
  // dist/entry-server.js
  // It seems it's a flat structure in dist for client assets + entry-server.js?
  // Wait, the build command was: vite build && vite build --ssr src/entry-server.jsx
  // The first 'vite build' puts client assets in 'dist'.
  // The second 'vite build --ssr' puts server asset in 'dist'.
  // So 'dist' contains both.
  
  app.use(express.static(path.resolve(__dirname, "dist")));

  // SSR handler
  app.use(async (req, res, next) => {
    // Skip API routes
    if (req.originalUrl.startsWith("/api")) {
      return next();
    }

    try {
      const url = req.originalUrl;
      // In production, we import the built server entry
      const { render } = await import("./dist/entry-server.js");
      
      const template = fs.readFileSync(path.resolve(__dirname, "dist/index.html"), "utf-8");
      const { html } = await render(url);
      
      // Inject the app-rendered HTML into the template.
      // The template usually has <!--app-html--> or similar placeholder.
      // If not, we might need to check how index.html looks.
      // Assuming standard Vite SSR setup.
      // Let's check index.html content if possible, but for now I'll assume standard replacement.
      // Actually, looking at server.js, it just sends back 'html' from render(url).
      // Let's look at server.js again.
      // server.js: const { html } = await render(url);
      // server.js: res.status(200).set({ "Content-Type": "text/html" }).end(html);
      // It seems render(url) returns the FULL html?
      // If so, we just send it.
      
      res.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (e) {
      console.error(e);
      res.status(500).end(e.message);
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

  const port = process.env.PORT || 8000;
  app.listen(port, () => {
    console.log(`[Server] Running at http://localhost:${port}`);
  });
}

createServer();
