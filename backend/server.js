import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB, { getDbStatus } from "./config/db.js";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import githubBranchRoutes from "./routes/githubBranchRoutes.js";
import githubActivityRoutes from "./routes/githubActivityRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import portfolioProfileRoutes from "./routes/portfolioProfileRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import { migrateLegacyWorkspaces } from "./services/workspaceMigrationService.js";

import path from "path";

dotenv.config();

// Connect to MongoDB and secure legacy workspaces once connected
connectDB().then((connected) => {
  if (connected) {
    migrateLegacyWorkspaces();
  }
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Serve static uploads directory for avatar files
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Base Route
app.get("/", (req, res) => {
  res.json({ message: "MERN Portfolio Backend API Server", status: "OK" });
});

// Health Check (includes real MongoDB status — never leaks credentials)
app.get("/api/health", (req, res) => {
  const db = getDbStatus();
  res.status(db.connected ? 200 : 503).json({
    status: db.connected ? "healthy" : "degraded",
    db,
    timestamp: new Date(),
  });
});

// Fail fast with clear error when MongoDB is disconnected instead of hanging 10s in Mongoose buffer
const requireDbConnection = (req, res, next) => {
  const db = getDbStatus();
  if (!db.connected) {
    return res.status(503).json({
      message: !db.hasMongoUri
        ? "Database disconnected: MONGO_URI environment variable is not set on the backend."
        : `Database disconnected (${db.state}): ${db.lastError || "Check MongoDB Atlas IP whitelist (0.0.0.0/0), credentials, and cluster status."}`,
    });
  }
  next();
};

// API Routes
app.use("/api/auth", requireDbConnection, authRoutes);
app.use("/api/workspaces", requireDbConnection, workspaceRoutes);
app.use("/api/tasks", requireDbConnection, taskRoutes);
app.use("/api/github-branches", requireDbConnection, githubBranchRoutes);
app.use("/api/github-activity", requireDbConnection, githubActivityRoutes);
app.use("/api/contact", requireDbConnection, contactRoutes);
app.use("/api/portfolio-profile", requireDbConnection, portfolioProfileRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});