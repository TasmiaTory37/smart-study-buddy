import express from "express";
import cors from "cors";
import morgan from "morgan";
import multer from "multer";

import env from "./config/env.js";
import { connectDB, isDBConnected } from "./config/db.js";
import { UPLOADS_DIR } from "./middleware/upload.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import materialRoutes from "./routes/materialRoutes.js";
import tutorRoutes from "./routes/tutorRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";

const app = express();

app.set("trust proxy", 1);

const allowedOrigins = new Set([
  env.clientUrl,
  "https://smart-study-buddy-32240.web.app",
  "https://smart-study-buddy-32240.firebaseapp.com",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "http://192.168.0.101:3000",
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin) || origin.endsWith(".vercel.app")) {
        callback(null, true);
        return;
      }
      callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Serve uploaded PDF/DOC/DOCX files
app.use("/uploads", express.static(UPLOADS_DIR));

// Root & API info endpoints
app.get("/", async (_req, res) => {
  if (!isDBConnected()) {
    await connectDB().catch(() => {});
  }
  res.json({
    name: "Smart Study Buddy API",
    status: "running",
    database: isDBConnected() ? "connected" : "disconnected",
    health: "/api/health",
    clientUrl: env.clientUrl,
  });
});

app.get("/api", async (_req, res) => {
  if (!isDBConnected()) {
    await connectDB().catch(() => {});
  }
  res.json({
    name: "Smart Study Buddy API",
    status: "running",
    database: isDBConnected() ? "connected" : "disconnected",
    publicEndpoints: ["/api/health"],
    protectedEndpoints: [
      "/api/auth/sync",
      "/api/users/me",
      "/api/dashboard",
      "/api/progress",
      "/api/materials",
      "/api/tutor/chats",
      "/api/quizzes",
    ],
  });
});

// Health check
app.get("/api/health", async (_req, res) => {
  if (!isDBConnected()) {
    await connectDB().catch(() => {});
  }
  res.json({
    status: "ok",
    database: isDBConnected() ? "connected" : "disconnected",
    geminiConfigured: Boolean(env.geminiApiKey && env.geminiApiKey.trim()),
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB is connected before handling database-backed API routes
app.use("/api", async (_req, res, next) => {
  if (!isDBConnected()) {
    try {
      await connectDB();
    } catch {
      return res.status(503).json({
        message:
          "Database is not connected. Please configure MONGODB_URI in environment variables.",
      });
    }
  }
  next();
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api", dashboardRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/tutor", tutorRoutes);
app.use("/api/quizzes", quizRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Central error handler
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "File size must be less than 20 MB.",
      });
    }
    return res.status(400).json({ message: err.message });
  }

  console.error("Unhandled server error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

export default app;
