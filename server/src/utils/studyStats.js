import Activity from "../models/Activity.js";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ORDERED_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Format byte count into human-readable size string.
 */
export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Format a Date into a concise relative timestamp for UI display.
 */
export function formatRelativeTime(dateInput) {
  if (!dateInput) return "Never";
  const date = new Date(dateInput);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? "" : "s"} ago`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;

  return date.toLocaleDateString();
}

/**
 * Normalize a user's weeklyActivity array in Mon..Sun order.
 */
export function getNormalizedWeeklyActivity(weeklyActivity = []) {
  const map = new Map(weeklyActivity.map((b) => [b.day, b.minutes || 0]));
  return ORDERED_WEEK.map((day) => ({
    day,
    minutes: map.get(day) || 0,
  }));
}

/**
 * Record a learning activity and update the user's study time, streak, and weekly activity.
 */
export async function recordStudyActivity({
  user,
  type,
  icon,
  title,
  badge = "Done",
  durationMinutes = 5,
  countAsSession = true,
}) {
  const now = new Date();
  const todayDay = DAY_NAMES[now.getDay()];

  if (countAsSession) {
    user.studySessionsCount = (user.studySessionsCount || 0) + 1;
  }

  user.studyTimeMinutes = (user.studyTimeMinutes || 0) + durationMinutes;

  const buckets = getNormalizedWeeklyActivity(user.weeklyActivity);
  user.weeklyActivity = buckets.map((bucket) =>
    bucket.day === todayDay
      ? { day: bucket.day, minutes: bucket.minutes + durationMinutes }
      : bucket
  );

  // Update daily streak based on UTC calendar days
  const todayKey = now.toISOString().slice(0, 10);
  const lastKey = user.lastStudyDate
    ? new Date(user.lastStudyDate).toISOString().slice(0, 10)
    : null;

  if (!lastKey) {
    user.streakDays = Math.max(user.streakDays || 0, 1);
  } else if (lastKey !== todayKey) {
    const yesterday = new Date(now);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);

    user.streakDays = lastKey === yesterdayKey ? (user.streakDays || 0) + 1 : 1;
  }

  user.bestStreakDays = Math.max(user.bestStreakDays || 1, user.streakDays || 1);
  user.lastStudyDate = now;

  await user.save();

  const activity = await Activity.create({
    userId: user._id,
    type,
    icon,
    title,
    badge,
    durationMinutes,
  });

  return activity;
}

