import dotenv from "dotenv";

dotenv.config();

const env = {
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  mongodbUri:
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/smart-study-buddy",
  firebaseProjectId:
    process.env.FIREBASE_PROJECT_ID || "smart-study-buddy-32240",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
};

export default env;

