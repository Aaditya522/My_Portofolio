import mongoose from "mongoose";

let lastDbError = null;
let retryTimer = null;
let listenersAttached = false;

const attachListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on("connected", () => {
    lastDbError = null;
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    console.log(
      `MongoDB Connected: ${mongoose.connection.host}/${mongoose.connection.name}`
    );
  });

  mongoose.connection.on("error", (err) => {
    lastDbError = err.message;
    console.error(`MongoDB Connection Error: ${err.message}`);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected. Scheduling reconnect...");
    scheduleReconnect();
  });
};

const scheduleReconnect = () => {
  if (retryTimer || mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return;
  }
  retryTimer = setTimeout(() => {
    retryTimer = null;
    connectDB();
  }, 10000);
};

export const getDbStatus = () => {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  const readyState = mongoose.connection.readyState;

  return {
    state: states[readyState] || "unknown",
    readyState,
    connected: readyState === 1,
    hasMongoUri: Boolean(process.env.MONGO_URI),
    host: readyState === 1 ? mongoose.connection.host : null,
    dbName: readyState === 1 ? mongoose.connection.name : null,
    lastError: readyState === 1 ? null : lastDbError,
  };
};

const connectDB = async () => {
  attachListeners();

  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/portfolio_db";

  if (!process.env.MONGO_URI && process.env.NODE_ENV === "production") {
    console.error(
      "WARNING: MONGO_URI environment variable is NOT set in production! Falling back to localhost will fail on Render."
    );
  } else if (!process.env.MONGO_URI) {
    console.warn(
      "MONGO_URI is not set. Attempting local fallback mongodb://localhost:27017/portfolio_db"
    );
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    lastDbError = null;
    return true;
  } catch (error) {
    lastDbError = error.message;
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log("Server running in disconnected/offline DB mode; retrying in 10s...");
    scheduleReconnect();
    return false;
  }
};

export default connectDB;
