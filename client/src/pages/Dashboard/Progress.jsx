import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FiActivity,
  FiAward,
  FiBookOpen,
  FiClock,
  FiTarget,
  FiTrendingUp,
} from "react-icons/fi";
import api from "../../services/api";
import { auth } from "../../firebase/firebase";

const getProgressCacheKey = () =>
  `ssb_progress_${auth.currentUser?.uid || "default"}`;

const readCachedProgress = () => {
  try {
    const raw = localStorage.getItem(getProgressCacheKey());
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const defaultProgress = {
  overview: {
    studyTimeHours: 0,
    todayMinutes: 0,
    dailyGoalMinutes: 120,
    materialsStudied: 0,
    quizzesCompleted: 0,
    quizAccuracy: 0,
    learningStreak: 0,
    bestStreak: 0,
  },
  weeklyActivity: [
    { day: "Mon", value: 0, minutes: 0 },
    { day: "Tue", value: 0, minutes: 0 },
    { day: "Wed", value: 0, minutes: 0 },
    { day: "Thu", value: 0, minutes: 0 },
    { day: "Fri", value: 0, minutes: 0 },
    { day: "Sat", value: 0, minutes: 0 },
    { day: "Sun", value: 0, minutes: 0 },
  ],
  subjects: [],
  recentQuizzes: [],
  recentActivities: [],
};

const Progress = () => {
  const [data, setData] = useState(() => readCachedProgress() || defaultProgress);
  const [loading, setLoading] = useState(() => !readCachedProgress());

  useEffect(() => {
    let ignore = false;
    api
      .get("/progress")
      .then((res) => {
        if (!ignore && res.data) {
          setData(res.data);
          try {
            localStorage.setItem(
              getProgressCacheKey(),
              JSON.stringify(res.data)
            );
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch((err) => {
        console.error("Failed to fetch progress:", err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const {
    overview,
    weeklyActivity,
    subjects,
    recentQuizzes = [],
    recentActivities = [],
  } = data;

  const daysToNextMilestone = Math.max(
    1,
    10 - ((overview.learningStreak || 0) % 10 || 10)
  );
  const nextMilestone =
    (Math.floor((overview.learningStreak || 0) / 10) + 1) * 10;
  const dailyGoalPct = Math.min(
    100,
    Math.round(
      ((overview.todayMinutes || 0) / (overview.dailyGoalMinutes || 120)) * 100
    )
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8B83FF]">
          Your Journey
        </p>

        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Learning Progress
        </h1>

        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Track your learning activity, quiz accuracy, and study history.
        </p>
      </motion.div>

      {/* Overview */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ProgressStat
          icon={<FiClock size={20} />}
          title="Study Time"
          value={loading ? "—" : `${overview.studyTimeHours}h`}
          description={`Today: ${overview.todayMinutes || 0} / ${overview.dailyGoalMinutes || 120} min (${dailyGoalPct}%)`}
        />

        <ProgressStat
          icon={<FiBookOpen size={20} />}
          title="Materials Studied"
          value={loading ? "—" : String(overview.materialsStudied)}
          description="In your library"
        />

        <ProgressStat
          icon={<FiTarget size={20} />}
          title="Quiz Accuracy"
          value={loading ? "—" : `${overview.quizAccuracy}%`}
          description={`${overview.quizzesCompleted || 0} quizzes completed`}
        />

        <ProgressStat
          icon={<FiAward size={20} />}
          title="Learning Streak"
          value={loading ? "—" : `${overview.learningStreak} days`}
          description={`Best: ${overview.bestStreak || 0} days`}
        />
      </section>

      {/* Main */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Weekly Activity */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 xl:col-span-2"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Weekly Activity</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Your study minutes across the week (goal:{" "}
                {overview.dailyGoalMinutes || 120} min/day)
              </p>
            </div>

            <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
              {overview.studyTimeHours}h logged
            </span>
          </div>

          <div className="mt-8 flex h-56 items-end justify-between gap-2 sm:gap-4">
            {weeklyActivity.map((item) => (
              <div
                key={item.day}
                title={`${item.minutes || 0} min`}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-[10px] font-medium text-[var(--text-muted)]">
                  {item.minutes || 0}m
                </span>
                <div className="flex h-full w-full items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(item.value, 4)}%` }}
                    transition={{ duration: 0.7 }}
                    className="w-full rounded-t-xl bg-gradient-to-t from-[#6C63FF] to-[#00D1FF] opacity-80"
                  />
                </div>

                <span className="text-[10px] text-[var(--text-muted)]">
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Streak */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative overflow-hidden rounded-3xl border border-[#6C63FF]/20 bg-gradient-to-br from-[#6C63FF]/15 via-[var(--bg-card)] to-[#00D1FF]/5 p-6"
        >
          <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#6C63FF]/20 blur-[70px]" />

          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#00D1FF] text-white">
              <FiTrendingUp size={23} />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#8B83FF]">
              Current Streak
            </p>

            <p className="mt-1 text-5xl font-bold">{overview.learningStreak}</p>

            <p className="mt-1 text-sm text-[var(--text-muted)]">
              days in a row 🔥
            </p>

            <div className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)]/60 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Today's Goal</span>
                <span className="font-semibold text-[var(--primary)]">
                  {dailyGoalPct}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] to-[#00D1FF]"
                  style={{ width: `${dailyGoalPct}%` }}
                />
              </div>
              <p className="mt-3 text-xs font-semibold">
                {daysToNextMilestone} more day
                {daysToNextMilestone === 1 ? "" : "s"} to reach {nextMilestone}{" "}
                days
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Subject Progress */}
      <section className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
        <div>
          <h2 className="text-lg font-bold">Subject Progress</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Your progress across your study materials
          </p>
        </div>

        {subjects.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
            {subjects.map((subject, index) => (
              <motion.div
                key={subject.id || subject.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="truncate text-sm font-semibold">
                    {subject.name}
                  </span>
                  <span className="text-xs font-bold text-[var(--primary)]">
                    {subject.progress}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[var(--border-color)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${subject.progress}%` }}
                    transition={{ duration: 0.8 }}
                    className={`h-full rounded-full bg-gradient-to-r ${subject.color}`}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[var(--border-color)] p-8 text-center text-xs text-[var(--text-muted)]">
            Add study materials and click "Continue Studying" to track subject
            progress here.
          </div>
        )}
      </section>

      {/* Quiz Performance & Activity Feed */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Quiz Performance */}
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Quiz Performance</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Your recent completed quizzes
              </p>
            </div>
            <FiTarget size={18} className="text-[#8B83FF]" />
          </div>

          {recentQuizzes.length > 0 ? (
            <div className="mt-5 space-y-3">
              {recentQuizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {quiz.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {quiz.difficulty} • {quiz.attemptsCount} attempt
                      {quiz.attemptsCount === 1 ? "" : "s"} • {quiz.attemptedAt}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[var(--primary)]">
                      {quiz.lastScore}%
                    </p>
                    <p className="text-[10px] text-emerald-400">
                      Best: {quiz.bestScore}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[var(--border-color)] p-8 text-center text-xs text-[var(--text-muted)]">
              Complete a quiz on the Quizzes page to track your score history.
            </div>
          )}
        </div>

        {/* Activity Timeline */}
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Activity History</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Your latest study sessions, uploads, and AI tutor logs
              </p>
            </div>
            <FiActivity size={18} className="text-[#22D3EE]" />
          </div>

          {recentActivities.length > 0 ? (
            <div className="mt-5 max-h-[340px] space-y-3 overflow-y-auto pr-1">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--border-color)] p-3.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-primary)] text-base">
                    {act.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {act.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {act.time}
                      {act.durationMinutes > 0
                        ? ` • +${act.durationMinutes} min`
                        : ""}
                    </p>
                  </div>
                  <span className="rounded-lg bg-[var(--primary)]/10 px-2.5 py-1 text-[10px] font-semibold text-[var(--primary)]">
                    {act.badge}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[var(--border-color)] p-8 text-center text-xs text-[var(--text-muted)]">
              Your learning activity timeline will appear here as you study.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const ProgressStat = ({ icon, title, value, description }) => {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6C63FF]/10 text-[#8B83FF]">
        {icon}
      </div>

      <p className="mt-4 text-xs text-[var(--text-muted)]">{title}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
        {description}
      </p>
    </motion.div>
  );
};

export default Progress;
