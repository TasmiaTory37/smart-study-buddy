import app from "../src/app.js";
import { connectDB } from "../src/config/db.js";

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (error) {
    console.error("Serverless MongoDB connection failed:", error.message);
  }
  return app(req, res);
}

