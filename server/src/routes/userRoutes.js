import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import Material from "../models/Material.js";
import Quiz from "../models/Quiz.js";

const router = Router();

router.use(requireAuth);

router.get("/me", async (req, res, next) => {
  try {
    const user = req.user;
    const [materialsCount, quizzes] = await Promise.all([
      Material.countDocuments({ userId: user._id }),
      Quiz.find({ userId: user._id, status: "Completed" }).select("lastScore"),
    ]);

    const completedQuizzes = quizzes.length;
    const accuracy =
      completedQuizzes > 0
        ? Math.round(
            quizzes.reduce((sum, q) => sum + (q.lastScore || 0), 0) /
              completedQuizzes
          )
        : 0;

    res.json({
      user: {
        id: user._id,
        firebaseUid: user.firebaseUid,
        name: user.name,
        email: user.email,
        photoURL: user.photoURL,
        accountType: user.accountType,
        preferences: user.preferences,
        createdAt: user.createdAt,
      },
      stats: {
        materialsCount,
        quizzesCount: completedQuizzes,
        streakDays: user.streakDays || 0,
        accuracy,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/me", async (req, res, next) => {
  try {
    const user = req.user;
    const { name, accountType, preferences } = req.body || {};

    if (typeof name === "string" && name.trim()) {
      user.name = name.trim();
    }

    if (typeof accountType === "string" && accountType.trim()) {
      user.accountType = accountType.trim();
    }

    if (preferences && typeof preferences === "object") {
      if (typeof preferences.emailNotifications === "boolean") {
        user.preferences.emailNotifications = preferences.emailNotifications;
      }
      if (typeof preferences.studyReminder === "boolean") {
        user.preferences.studyReminder = preferences.studyReminder;
      }
      if (typeof preferences.weeklyReport === "boolean") {
        user.preferences.weeklyReport = preferences.weeklyReport;
      }
      if (preferences.theme === "dark" || preferences.theme === "light") {
        user.preferences.theme = preferences.theme;
      }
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

