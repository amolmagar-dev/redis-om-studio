/**
 * API Routes Index
 *
 * Aggregates all API routes and exports them as a single router.
 */

import { Router } from "express";
import connectionsRouter from "./connections.js";
import redisRouter from "./redis.js";

const router = Router();

// Mount route modules
router.use("/connections", connectionsRouter);
router.use("/redis", redisRouter);

// Health check endpoint
router.get("/health", (req, res) => {
  res.json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

export default router;
