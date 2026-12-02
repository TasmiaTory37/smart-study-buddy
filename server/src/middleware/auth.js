import { createRemoteJWKSet, jwtVerify } from "jose";
import env from "../config/env.js";
import User from "../models/User.js";

const FIREBASE_JWKS_URL = new URL(
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
);

const jwks = createRemoteJWKSet(FIREBASE_JWKS_URL);

/**
 * Verify a Firebase ID token using Google's public JWKS and attach the MongoDB user.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Missing or invalid Authorization header.",
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: "Authentication token required." });
    }

    let payload;
    try {
      const verified = await jwtVerify(token, jwks, {
        issuer: `https://securetoken.google.com/${env.firebaseProjectId}`,
        audience: env.firebaseProjectId,
      });
      payload = verified.payload;
    } catch (jwtError) {
      console.error("Firebase JWT verification failed:", jwtError.message);
      return res.status(401).json({
        message: "Invalid or expired authentication token.",
      });
    }

    const firebaseUid = payload.user_id || payload.sub;
    if (!firebaseUid) {
      return res.status(401).json({ message: "Invalid Firebase token subject." });
    }

    const email = typeof payload.email === "string" ? payload.email : "";
    const name =
      (typeof payload.name === "string" && payload.name.trim()) ||
      (email ? email.split("@")[0] : "Student");
    const photoURL = typeof payload.picture === "string" ? payload.picture : "";

    let user = await User.findOne({ firebaseUid });
    if (!user) {
      user = await User.findOneAndUpdate(
        { firebaseUid },
        {
          $setOnInsert: {
            firebaseUid,
            name,
            email,
            photoURL,
          },
        },
        {
          upsert: true,
          new: true,
        }
      );
    }

    if ((email && !user.email) || (photoURL && !user.photoURL)) {
      if (email && !user.email) user.email = email;
      if (photoURL && !user.photoURL) user.photoURL = photoURL;
      await user.save();
    }

    req.auth = {
      firebaseUid,
      email,
      name,
      photoURL,
    };
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

