import env from "./config/env.js";
import { connectDB } from "./config/db.js";
import app from "./app.js";

async function startServer() {
  try {
    await connectDB();
  } catch (error) {
    console.warn(
      "Starting Express server without an active MongoDB connection. Check MONGODB_URI in server/.env.",
      error.message
    );
  }

  app.listen(env.port, () => {
    console.log(`Smart Study Buddy server listening on http://localhost:${env.port}`);
  });
}

startServer();

