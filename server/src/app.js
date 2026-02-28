import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import "express-async-errors";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import tenantRoutes from "./routes/tenantRoutes.js";

import { responseTimeMiddleware } from "./middleware/metricsMiddleware.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

export const createApp = () => {
  const app = express();

  // Body parsers
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  // CORS configuration
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  app.use(
    cors({
      origin: clientUrl,
      credentials: true,
    })
  );

  // Logger (only in development)
  if (process.env.NODE_ENV !== "production") {
    app.use(morgan("dev"));
  }

  // Tenant-aware response time metrics
  app.use(responseTimeMiddleware);

  // Static uploads directory
  const uploadsPath = path.resolve("uploads");
  app.use("/uploads", express.static(uploadsPath));

  // Health check
  app.get("/api/health", (req, res) => res.json({ ok: true }));

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/posts", postRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/comments", commentRoutes);
  app.use("/api/uploads", uploadRoutes);
  app.use("/api/activity", activityRoutes);
  app.use("/api/tenants", tenantRoutes);

  // Error Handling
  app.use(notFound);
  app.use(errorHandler);

  return app;
};