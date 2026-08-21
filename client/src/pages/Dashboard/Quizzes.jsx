import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiAward,
  FiClock,
  FiPlus,
  FiTarget,
  FiTrendingUp,
} from "react-icons/fi";

const quizzes = [
  {
    title: "React Fundamentals",
    questions: 20,
    time: "15 min",
    score: "92%",
    status: "Completed",
    difficulty: "Medium",
  },
  {
    title: "Database Systems",
    questions: 15,
    time: "12 min",
    score: "88%",
    status: "Completed",
    difficulty: "Hard",
  },
  {
    title: "Data Structures",
    questions: 25,
    time: "20 min",
    score: "Not attempted",
    status: "New",
    difficulty: "Medium",
  },
  {
    title: "HTML & CSS",
    questions: 20,
    time: "15 min",
    score: "76%",
    status: "Completed",
    difficulty: "Easy",
  },
];

const Quizzes = () => {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8B83FF]">
            Practice & Test
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Quizzes
          </h1>

          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Test your knowledge and improve your understanding.
          </p>
        </div>

        <button className="flex w-fit items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--primary)]/20 transition hover:-translate-y-0.5 hover:bg-[var(--primary-hover)]">
          <FiPlus size={17} />
          Create Quiz
        </button>
      </motion.div>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <QuizStat
          icon={<FiTarget size={20} />}
          title="Quizzes Completed"
          value="18"
          text="+4 this month"
        />

        <QuizStat
          icon={<FiAward size={20} />}
          title="Average Score"
          value="87%"
          text="+6% this month"
        />

        <QuizStat
          icon={<FiTrendingUp size={20} />}
          title="Best Score"
          value="96%"
          text="React Fundamentals"
        />
      </section>

      {/* Quiz List */}
      <section className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold">Available Quizzes</h2>

          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Choose a quiz and start practicing.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {quizzes.map((quiz, index) => (
            <motion.div
              key={quiz.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -2 }}
              className="rounded-2xl border border-[var(--border-color)] p-5 transition hover:border-[#6C63FF]/30 hover:bg-[var(--bg-card-hover)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#6C63FF]/10 text-[#8B83FF]">
                  <FiTarget size={20} />
                </div>

                <span
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                    quiz.status === "New"
                      ? "bg-[#00D1FF]/10 text-[#22D3EE]"
                      : "bg-emerald-500/10 text-emerald-400"
                  }`}
                >
                  {quiz.status}
                </span>
              </div>

              <h3 className="mt-5 text-base font-bold">{quiz.title}</h3>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--text-muted)]">
                <span>{quiz.questions} questions</span>

                <span className="flex items-center gap-1">
                  <FiClock size={13} />
                  {quiz.time}
                </span>

                <span>{quiz.difficulty}</span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-color)] pt-4">
                <div>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    Previous score
                  </p>

                  <p className="mt-1 text-sm font-bold">{quiz.score}</p>
                </div>

                <button className="flex items-center gap-2 rounded-lg bg-[var(--primary)]/10 px-3 py-2 text-xs font-semibold text-[var(--primary)] transition hover:bg-[var(--primary)]/20">
                  {quiz.status === "New" ? "Start Quiz" : "Retake"}
                  <FiArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

const QuizStat = ({ icon, title, value, text }) => {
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

      <p className="mt-1 text-[11px] text-emerald-400">{text}</p>
    </motion.div>
  );
};

export default Quizzes;