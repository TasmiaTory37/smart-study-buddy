import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiBookOpen,
  FiClock,
  FiFileText,
  FiMessageCircle,
  FiPlus,
  FiTarget,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase/firebase";
import api from "../../services/api";

const defaultDashboard = {
  stats: {
    studySessions: 0,
    studyTimeHours: 0,
    quizAccuracy: 0,
    learningStreak: 0,
    bestStreak: 0,
  },
  continueLearning: [],
  weeklyProgress: [
    { day: "Mon", minutes: 0, percent: 0 },
    { day: "Tue", minutes: 0, percent: 0 },
    { day: "Wed", minutes: 0, percent: 0 },
    { day: "Thu", minutes: 0, percent: 0 },
    { day: "Fri", minutes: 0, percent: 0 },
  ],
  recentActivity: [],
};

const getDashboardCacheKey = () =>
  `ssb_dashboard_${auth.currentUser?.uid || "default"}`;

const readCachedDashboard = () => {
  try {
    const raw = localStorage.getItem(getDashboardCacheKey());
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [data, setData] = useState(() => readCachedDashboard() || defaultDashboard);
  const [loading, setLoading] = useState(() => !readCachedDashboard());

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const cached = readCachedDashboard();
        if (cached) {
          setData(cached);
          setLoading(false);
        }
        api
          .get("/dashboard")
          .then((res) => {
            if (res.data) {
              setData(res.data);
              try {
                localStorage.setItem(
                  getDashboardCacheKey(),
                  JSON.stringify(res.data)
                );
              } catch {
                // Ignore storage errors
              }
            }
          })
          .catch((err) => {
            console.error("Failed to fetch dashboard:", err);
          })
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const userName =
    user?.displayName || user?.email?.split("@")[0] || "Student";

  const { stats, continueLearning, weeklyProgress, recentActivity } = data;
  const weekdayBars = weeklyProgress.slice(0, 5);

  const learningStyles = [
    {
      icon: <FiFileText size={19} />,
      iconBg: "bg-[#6C63FF]/10",
      iconColor: "text-[#8B83FF]",
    },
    {
      icon: <FiBookOpen size={19} />,
      iconBg: "bg-[#00D1FF]/10",
      iconColor: "text-[#22D3EE]",
    },
    {
      icon: <FiZap size={19} />,
      iconBg: "bg-[#A855F7]/10",
      iconColor: "text-[#C084FC]",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* WELCOME HERO */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#6C63FF]/10 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-56 w-56 rounded-full bg-[#00D1FF]/10 blur-[100px]" />

        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#6C63FF]/20 bg-[#6C63FF]/10 px-3 py-1.5 text-xs font-medium text-[#9B94FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D1FF]" />
              Your learning space
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Welcome back, {userName} 👋
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--text-muted)] sm:text-base">
              Ready to continue learning? Pick up where you left off or start
              something new today.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/dashboard/materials")}
            className="group inline-flex w-fit items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--primary)]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[var(--primary-hover)] hover:shadow-xl"
          >
            <FiPlus size={18} />
            Start Studying
            <FiArrowRight
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>
        </div>
      </motion.section>

      {/* STATS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<FiBookOpen size={20} />}
          iconBg="bg-[#6C63FF]/10"
          iconColor="text-[#8B83FF]"
          title="Study Sessions"
          value={loading ? "—" : String(stats.studySessions)}
          description="Completed activities"
        />

        <StatCard
          icon={<FiClock size={20} />}
          iconBg="bg-[#00D1FF]/10"
          iconColor="text-[#22D3EE]"
          title="Study Time"
          value={loading ? "—" : `${stats.studyTimeHours}h`}
          description="Total logged focus"
        />

        <StatCard
          icon={<FiTarget size={20} />}
          iconBg="bg-[#A855F7]/10"
          iconColor="text-[#C084FC]"
          title="Quiz Accuracy"
          value={loading ? "—" : `${stats.quizAccuracy}%`}
          description="Average quiz score"
        />

        <StatCard
          icon={<FiTrendingUp size={20} />}
          iconBg="bg-emerald-500/10"
          iconColor="text-emerald-400"
          title="Learning Streak"
          value={loading ? "—" : `${stats.learningStreak} days`}
          description={`Best: ${stats.bestStreak || 0} days`}
        />
      </section>

      {/* MAIN GRID */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* CONTINUE LEARNING */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 xl:col-span-2"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Continue Learning</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Pick up where you left off
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/dashboard/materials")}
              className="text-xs font-semibold text-[var(--primary)] hover:text-[var(--primary-hover)]"
            >
              View all
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {continueLearning.length > 0 ? (
              continueLearning.map((item, idx) => {
                const style = learningStyles[idx % learningStyles.length];
                return (
                  <LearningItem
                    key={item.id}
                    icon={style.icon}
                    iconBg={style.iconBg}
                    iconColor={style.iconColor}
                    title={item.title}
                    subtitle={`${item.type} • ${item.description}`}
                    progress={`${item.progress}%`}
                    onClick={() => navigate("/dashboard/materials")}
                  />
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] p-8 text-center">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  No study materials yet
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Upload a PDF, DOCX, or paste notes to begin studying.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard/materials")}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)]/10 px-4 py-2 text-xs font-semibold text-[var(--primary)] transition hover:bg-[var(--primary)]/20"
                >
                  <FiPlus size={14} />
                  Add Material
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* AI STUDY BUDDY */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative overflow-hidden rounded-3xl border border-[#6C63FF]/20 bg-gradient-to-br from-[#6C63FF]/10 via-[var(--bg-card)] to-[#00D1FF]/5 p-6"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#6C63FF]/15 blur-[70px]" />

          <div className="relative z-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#00D1FF] text-white shadow-lg shadow-[#6C63FF]/20">
              <FiZap size={22} />
            </div>

            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#8B83FF]">
              AI Study Buddy
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Need help understanding something?
            </h2>

            <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
              Ask your AI tutor anything about your study materials and get a
              simple explanation.
            </p>

            <button
              type="button"
              onClick={() => navigate("/dashboard/ai-tutor")}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm font-semibold transition-all duration-300 hover:border-[#6C63FF]/30 hover:bg-[var(--bg-card-hover)]"
            >
              <FiMessageCircle size={17} />
              Ask AI Tutor
              <FiArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      </section>

      {/* BOTTOM GRID */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Weekly Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Weekly Progress</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Your study activity this week
              </p>
            </div>

            <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
              {stats.studyTimeHours}h total
            </span>
          </div>

          <div className="mt-7 space-y-5">
            {weekdayBars.map((bar) => (
              <ProgressBar
                key={bar.day}
                label={bar.day}
                value={`${bar.percent}%`}
              />
            ))}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Recent Activity</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Your latest learning activity
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/dashboard/progress")}
              className="text-xs font-semibold text-[var(--primary)]"
            >
              See all
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {recentActivity.length > 0 ? (
              recentActivity.map((act) => (
                <ActivityItem
                  key={act.id}
                  icon={act.icon}
                  title={act.title}
                  time={act.time}
                  score={act.score}
                />
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] p-8 text-center text-xs text-[var(--text-muted)]">
                Your recent study sessions, uploads, and quizzes will appear
                here.
              </div>
            )}
          </div>
        </motion.div>
      </section>
    </div>
  );
};

const StatCard = ({ icon, iconBg, iconColor, title, value, description }) => {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
        >
          {icon}
        </div>
        <span className="text-xs text-emerald-400">↑</span>
      </div>

      <p className="mt-5 text-xs font-medium text-[var(--text-muted)]">
        {title}
      </p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
        {description}
      </p>
    </motion.div>
  );
};

const LearningItem = ({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  progress,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick?.();
      }}
      className="cursor-pointer rounded-2xl border border-[var(--border-color)] p-4 transition-all duration-300 hover:border-[var(--primary)]/20 hover:bg-[var(--bg-card-hover)]"
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{title}</p>
              <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                {subtitle}
              </p>
            </div>

            <span className="text-xs font-semibold text-[var(--primary)]">
              {progress}
            </span>
          </div>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] to-[#00D1FF]"
              style={{ width: progress }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const ProgressBar = ({ label, value }) => {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-[var(--text-secondary)]">{label}</span>
        <span className="text-xs font-semibold text-[var(--text-primary)]">
          {value}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-[var(--border-color)]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] to-[#00D1FF]"
          style={{ width: value }}
        />
      </div>
    </div>
  );
};

const ActivityItem = ({ icon, title, time, score }) => {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-color)] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-primary)] text-lg">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{time}</p>
      </div>

      <span className="rounded-lg bg-[var(--primary)]/10 px-2.5 py-1 text-[10px] font-semibold text-[var(--primary)]">
        {score}
      </span>
    </div>
  );
};

export default Dashboard;
