import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

/**
 * Sync Firebase authenticated user with MongoDB User document.
 */
router.post("/sync", requireAuth, async (req, res, next) => {
  try {
    const { name, photoURL } = req.body || {};
    const user = req.user;

    if (typeof name === "string" && name.trim()) {
      user.name = name.trim();
    }
    if (typeof photoURL === "string" && photoURL.trim()) {
      user.photoURL = photoURL.trim();
    }

    await user.save();

    res.json({
      user: {
        id: user._id,
        firebaseUid: user.firebaseUid,
        name: user.name,
        email: user.email,
        photoURL: user.photoURL,
        accountType: user.accountType,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;

