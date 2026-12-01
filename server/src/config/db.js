import dns from "node:dns";
import mongoose from "mongoose";
import env from "./env.js";

let cachedPromise = null;

/**
 * Connect to MongoDB using Mongoose (cached across serverless invocations).
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    // Work around Windows/Node c-ares defaulting to 127.0.0.1 for mongodb+srv SRV lookups
    if (env.mongodbUri.startsWith("mongodb+srv://")) {
      const currentServers = dns.getServers();
      if (
        currentServers.length === 0 ||
        currentServers.every((s) => s === "127.0.0.1" || s === "::1")
      ) {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
      }
    }

    mongoose.set("strictQuery", true);
    cachedPromise = mongoose
      .connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        console.error("MongoDB connection error:", error.message);
        throw error;
      });
  }

  return cachedPromise;
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}
