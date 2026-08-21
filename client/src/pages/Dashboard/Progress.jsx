import { motion } from "framer-motion";
import {
  FiAward,
  FiBookOpen,
  FiClock,
  FiTarget,
  FiTrendingUp,
} from "react-icons/fi";

const subjects = [
  {
    name: "Web Development",
    progress: 82,
    color: "from-[#6C63FF] to-[#00D1FF]",
  },
  {
    name: "Data Structures",
    progress: 68,
    color: "from-[#A855F7] to-[#6C63FF]",
  },
  {
    name: "Database Systems",
    progress: 55,
    color: "from-[#00D1FF] to-[#6C63FF]",
  },
  {
    name: "Computer Networks",
    progress: 42,
    color: "from-emerald-400 to-[#00D1FF]",
  },
];

const weeklyData = [
  { day: "Mon", value: 75 },
  { day: "Tue", value: 55 },
  { day: "Wed", value: 90 },
  { day: "Thu", value: 45 },
  { day: "Fri", value: 80 },
  { day: "Sat", value: 60 },
  { day: "Sun", value: 35 },
];

const Progress = () => {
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
          Track your learning activity and see how far you've come.
        </p>
      </motion.div>

      {/* Overview */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ProgressStat
          icon={<FiClock size={20} />}
          title="Study Time"
          value="18.5h"
          description="This week"
        />

        <ProgressStat
          icon={<FiBookOpen size={20} />}
          title="Materials Studied"
          value="32"
          description="+8 this month"
        />

        <ProgressStat
          icon={<FiTarget size={20} />}
          title="Quiz Accuracy"
          value="87%"
          description="+5% improvement"
        />

        <ProgressStat
          icon={<FiAward size={20} />}
          title="Learning Streak"
          value="7 days"
          description="Personal best"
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
                Your study activity over the last 7 days
              </p>
            </div>

            <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
              +18%
            </span>
          </div>

          <div className="mt-8 flex h-56 items-end justify-between gap-2 sm:gap-4">
            {weeklyData.map((item) => (
              <div
                key={item.day}
                className="flex h-full flex-1 flex-col items-center justify-end gap-3"
              >
                <div className="flex h-full w-full items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${item.value}%` }}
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

            <p className="mt-1 text-5xl font-bold">7</p>

            <p className="mt-1 text-sm text-[var(--text-muted)]">
              days in a row 🔥
            </p>

            <div className="mt-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)]/60 p-4">
              <p className="text-xs text-[var(--text-muted)]">
                Keep going!
              </p>

              <p className="mt-1 text-sm font-semibold">
                3 more days to reach 10 days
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
            Your progress across different subjects
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
          {subjects.map((subject, index) => (
            <motion.div
              key={subject.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">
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