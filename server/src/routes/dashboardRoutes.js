import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import Material from "../models/Material.js";
import Quiz from "../models/Quiz.js";
import Activity from "../models/Activity.js";
import {
  formatRelativeTime,
  getNormalizedWeeklyActivity,
} from "../utils/studyStats.js";

const router = Router();

router.use(requireAuth);

const DAILY_GOAL_MINUTES = 120;
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function computeQuizAccuracy(completedQuizzes) {
  if (!completedQuizzes.length) return 0;
  const total = completedQuizzes.reduce(
    (sum, quiz) => sum + (quiz.lastScore || 0),
    0
  );
  return Math.round(total / completedQuizzes.length);
}

router.get("/dashboard", async (req, res, next) => {
  try {
    const user = req.user;

    const [recentMaterials, completedQuizzes, recentActivities] =
      await Promise.all([
        Material.find({ userId: user._id })
          .sort({ lastStudiedAt: -1, createdAt: -1 })
          .limit(3),
        Quiz.find({ userId: user._id, status: "Completed" }).select(
          "lastScore"
        ),
        Activity.find({ userId: user._id }).sort({ createdAt: -1 }).limit(6),
      ]);

    const weekly = getNormalizedWeeklyActivity(user.weeklyActivity).map(
      (bucket) => ({
        day: bucket.day,
        minutes: bucket.minutes,
        percent: Math.min(
          100,
          Math.round((bucket.minutes / DAILY_GOAL_MINUTES) * 100)
        ),
      })
    );

    const studyTimeHours = Number(
      ((user.studyTimeMinutes || 0) / 60).toFixed(1)
    );

    res.json({
      stats: {
        studySessions: user.studySessionsCount || 0,
        studyTimeHours,
        quizAccuracy: computeQuizAccuracy(completedQuizzes),
        learningStreak: user.streakDays || 0,
        bestStreak: user.bestStreakDays || 0,
      },
      continueLearning: recentMaterials.map((m) => ({
        id: m._id,
        title: m.title,
        description: m.description,
        progress: m.progress,
        type: m.type,
        icon: m.icon,
        studyMode: m.studyMode,
        lastStudied: formatRelativeTime(m.lastStudiedAt || m.createdAt),
      })),
      weeklyProgress: weekly,
      recentActivity: recentActivities.map((a) => ({
        id: a._id,
        icon: a.icon,
        title: a.title,
        time: formatRelativeTime(a.createdAt),
        score: a.badge,
      })),
    });
  } catch (error) {
    next(error);
  }
});

router.get("/progress", async (req, res, next) => {
  try {
    const user = req.user;

    const [materials, completedQuizzes, activities] = await Promise.all([
      Material.find({ userId: user._id })
        .sort({ progress: -1, updatedAt: -1 })
        .limit(8),
      Quiz.find({ userId: user._id, status: "Completed" })
        .sort({ lastAttemptAt: -1, updatedAt: -1 })
        .limit(8),
      Activity.find({ userId: user._id }).sort({ createdAt: -1 }).limit(15),
    ]);

    const normalizedWeek = getNormalizedWeeklyActivity(user.weeklyActivity);
    const todayName = DAY_NAMES[new Date().getDay()];
    const todayBucket = normalizedWeek.find((b) => b.day === todayName);

    const weeklyActivity = normalizedWeek.map((bucket) => ({
      day: bucket.day,
      minutes: bucket.minutes,
      value: Math.min(
        100,
        Math.round((bucket.minutes / DAILY_GOAL_MINUTES) * 100)
      ),
    }));

    const gradients = [
      "from-[#6C63FF] to-[#00D1FF]",
      "from-[#A855F7] to-[#6C63FF]",
      "from-[#00D1FF] to-[#6C63FF]",
      "from-emerald-400 to-[#00D1FF]",
    ];

    res.json({
      overview: {
        studyTimeHours: Number(((user.studyTimeMinutes || 0) / 60).toFixed(1)),
        todayMinutes: todayBucket?.minutes || 0,
        dailyGoalMinutes: DAILY_GOAL_MINUTES,
        materialsStudied: materials.length,
        quizzesCompleted: completedQuizzes.length,
        quizAccuracy: computeQuizAccuracy(completedQuizzes),
        learningStreak: user.streakDays || 0,
        bestStreak: user.bestStreakDays || 0,
      },
      weeklyActivity,
      subjects: materials.map((m, idx) => ({
        id: m._id,
        name: m.title,
        progress: m.progress,
        color: gradients[idx % gradients.length],
      })),
      recentQuizzes: completedQuizzes.map((q) => ({
        id: q._id,
        title: q.title,
        difficulty: q.difficulty,
        lastScore: q.lastScore ?? 0,
        bestScore: q.bestScore ?? q.lastScore ?? 0,
        attemptsCount: q.attemptsCount || 1,
        attemptedAt: formatRelativeTime(q.lastAttemptAt || q.updatedAt),
      })),
      recentActivities: activities.map((a) => ({
        id: a._id,
        type: a.type,
        icon: a.icon,
        title: a.title,
        badge: a.badge,
        durationMinutes: a.durationMinutes || 0,
        time: formatRelativeTime(a.createdAt),
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
