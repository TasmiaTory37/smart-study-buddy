import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiAlertCircle,
  FiArrowRight,
  FiAward,
  FiCheckCircle,
  FiClock,
  FiDownload,
  FiPlus,
  FiSearch,
  FiTarget,
  FiTrash2,
  FiTrendingUp,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import api from "../../services/api";
import { auth } from "../../firebase/firebase";

const getQuizzesCacheKey = () =>
  `ssb_quizzes_${auth.currentUser?.uid || "default"}`;

const getMaterialsCacheKey = () =>
  `ssb_materials_${auth.currentUser?.uid || "default"}`;

const readCachedQuizzes = () => {
  try {
    const raw = localStorage.getItem(getQuizzesCacheKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && Array.isArray(parsed.quizzes) ? parsed : null;
  } catch {
    return null;
  }
};

const writeCachedQuizzes = (payload) => {
  try {
    localStorage.setItem(getQuizzesCacheKey(), JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
};

const readCachedMaterials = () => {
  try {
    const raw = localStorage.getItem(getMaterialsCacheKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getQuizResultCacheKey = (quizId) =>
  `ssb_quiz_result_${auth.currentUser?.uid || "default"}_${quizId}`;

const readCachedQuizResult = (quizId) => {
  try {
    const raw = localStorage.getItem(getQuizResultCacheKey(quizId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCachedQuizResult = (quizId, payload) => {
  try {
    localStorage.setItem(
      getQuizResultCacheKey(quizId),
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage errors
  }
};

const refreshWorkspaceProgressCaches = () => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  api
    .get("/progress")
    .then((res) => {
      if (res.data) {
        localStorage.setItem(`ssb_progress_${uid}`, JSON.stringify(res.data));
      }
    })
    .catch(() => {});
  api
    .get("/dashboard")
    .then((res) => {
      if (res.data) {
        localStorage.setItem(`ssb_dashboard_${uid}`, JSON.stringify(res.data));
      }
    })
    .catch(() => {});
};

function formatTimer(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function downloadTextFile(filename, content, mimeType = "text/markdown;charset=utf-8") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function slugify(text = "quiz") {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "quiz"
  );
}

const Quizzes = () => {
  const [searchParams] = useSearchParams();
  const paramMaterialId = searchParams.get("materialId") || "";
  const paramTopic = searchParams.get("topic") || "";

  const [quizzes, setQuizzes] = useState(
    () => readCachedQuizzes()?.quizzes || []
  );
  const [materials, setMaterials] = useState(() => readCachedMaterials());
  const [stats, setStats] = useState(
    () =>
      readCachedQuizzes()?.stats || {
        completedCount: 0,
        averageScore: 0,
        bestScore: 0,
        bestQuizTitle: "No quizzes completed yet",
      }
  );
  const [loading, setLoading] = useState(() => !readCachedQuizzes());
  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");

  // Create Quiz Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(() =>
    Boolean(paramMaterialId || paramTopic)
  );
  const [quizTitle, setQuizTitle] = useState(() =>
    paramTopic ? `${paramTopic} Quiz` : ""
  );
  const [topic, setTopic] = useState(() => paramTopic);
  const [materialId, setMaterialId] = useState(() => paramMaterialId);
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionFormat, setQuestionFormat] = useState("mixed");
  const [numQuestions, setNumQuestions] = useState(5);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Active Quiz Runner state
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [explainingId, setExplainingId] = useState(null);
  const [startedAt, setStartedAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const fetchQuizzes = async () => {
    try {
      const res = await api.get("/quizzes");
      const list = res.data?.quizzes || [];
      setQuizzes(list);
      if (res.data?.stats) {
        setStats(res.data.stats);
      }
      writeCachedQuizzes({ quizzes: list, stats: res.data?.stats });
    } catch (err) {
      console.error("Failed to fetch quizzes:", err);
    }
  };

  useEffect(() => {
    let ignore = false;
    api
      .get("/quizzes")
      .then((res) => {
        if (ignore) return;
        const list = res.data?.quizzes || [];
        setQuizzes(list);
        if (res.data?.stats) {
          setStats(res.data.stats);
        }
        writeCachedQuizzes({ quizzes: list, stats: res.data?.stats });
      })
      .catch((err) => {
        console.error("Failed to fetch quizzes:", err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    api
      .get("/materials")
      .then((res) => {
        if (ignore) return;
        const list = res.data?.materials || [];
        setMaterials(list);
        if (paramMaterialId) {
          const matched = list.find((m) => m.id === paramMaterialId);
          if (matched) {
            setQuizTitle((prev) => prev || `${matched.title} Quiz`);
          }
        }
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [paramMaterialId]);

  useEffect(() => {
    if (!activeQuiz || quizResult) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [activeQuiz, quizResult]);

  const openQuizRunner = async (quizId) => {
    try {
      const res = await api.get(`/quizzes/${quizId}`);
      const loaded = res.data?.quiz;
      if (!loaded) return;
      setActiveQuiz(loaded);
      setAnswers(
        loaded.questions.map((q) => (q.type === "short_answer" ? "" : -1))
      );
      setCurrentIndex(0);
      setQuizResult(null);
      setStartedAt(Date.now());
      setSecondsLeft((loaded.timeLimitMinutes || 10) * 60);
    } catch (err) {
      console.error("Failed to open quiz:", err);
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    setCreateError("");
    if (!quizTitle.trim() && !topic.trim() && !materialId) {
      setCreateError("Please enter a title/topic or choose a study material.");
      return;
    }

    setCreating(true);
    try {
      const res = await api.post("/quizzes/generate", {
        title: quizTitle.trim(),
        topic: topic.trim(),
        materialId: materialId || null,
        difficulty,
        questionFormat,
        numQuestions: Number(numQuestions),
      });
      await fetchQuizzes();
      setIsCreateOpen(false);
      setQuizTitle("");
      setTopic("");
      setMaterialId("");

      if (res.data?.quiz) {
        openQuizRunner(res.data.quiz.id);
      }
    } catch (err) {
      setCreateError(
        err.response?.data?.message || "Failed to generate quiz."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleSelectOption = (optionIndex) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIndex;
      return next;
    });
  };

  const handleShortAnswerChange = (text) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = text;
      return next;
    });
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz || submitting) return;
    setSubmitting(true);
    try {
      const durationMinutes = Math.max(
        1,
        Math.round((Date.now() - (startedAt || Date.now())) / 60000)
      );
      const res = await api.post(`/quizzes/${activeQuiz.id}/submit`, {
        answers,
        durationMinutes,
      });
      setQuizResult(res.data);
      writeCachedQuizResult(activeQuiz.id, res.data);
      fetchQuizzes();
      refreshWorkspaceProgressCaches();
    } catch (err) {
      console.error("Failed to submit quiz:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const openSavedResult = async (quiz) => {
    const cached = readCachedQuizResult(quiz.id);
    if (cached) {
      setActiveQuiz(quiz);
      setQuizResult(cached);
    }

    try {
      const res = await api.get(`/quizzes/${quiz.id}/result`);
      if (res.data) {
        setActiveQuiz(res.data.quiz || quiz);
        setQuizResult(res.data);
        writeCachedQuizResult(quiz.id, res.data);
      }
    } catch (err) {
      if (!cached) {
        console.error("No saved result found, opening quiz:", err);
        openQuizRunner(quiz.id);
      }
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    try {
      await api.delete(`/quizzes/${quizId}`);
      setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
      fetchQuizzes();
    } catch (err) {
      console.error("Failed to delete quiz:", err);
    }
  };

  const handleDeepExplainMistake = async (item) => {
    if (!activeQuiz || explainingId) return;
    setExplainingId(item.questionId);
    try {
      const studentAnswer =
        item.type === "short_answer"
          ? item.studentAnswerText
          : item.selectedIndex >= 0
            ? item.options[item.selectedIndex]
            : "";
      const res = await api.post(`/quizzes/${activeQuiz.id}/explain-mistake`, {
        questionId: item.questionId,
        studentAnswer,
      });
      if (res.data?.mistakeAnalysis) {
        setQuizResult((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            results: prev.results.map((r) =>
              r.questionId === item.questionId
                ? { ...r, mistakeAnalysis: res.data.mistakeAnalysis }
                : r
            ),
          };
        });
      }
    } catch (err) {
      console.error("Failed to explain mistake:", err);
    } finally {
      setExplainingId(null);
    }
  };

  const handleExportQuiz = async (quizId) => {
    try {
      const res = await api.get(`/quizzes/${quizId}/export`);
      const qData = res.data?.quiz;
      if (!qData) return;

      const lines = [
        `# ${qData.title}`,
        `Difficulty: ${qData.difficulty} | Questions: ${qData.questions.length}`,
        "",
      ];

      qData.questions.forEach((q, idx) => {
        lines.push(`## Question ${idx + 1} (${q.type === "short_answer" ? "Short Answer" : "Multiple Choice"})`);
        lines.push(q.question);
        lines.push("");
        if (q.type === "short_answer") {
          lines.push(`**Sample Answer:** ${q.sampleAnswer}`);
        } else {
          q.options.forEach((opt, optIdx) => {
            lines.push(`- ${String.fromCharCode(65 + optIdx)}. ${opt}`);
          });
          lines.push(
            `**Correct Answer:** ${String.fromCharCode(65 + (q.correctIndex || 0))}. ${q.options[q.correctIndex || 0] || ""}`
          );
        }
        if (q.explanation) lines.push(`**Explanation:** ${q.explanation}`);
        if (q.example) lines.push(`**Example:** ${q.example}`);
        lines.push("");
      });

      downloadTextFile(`${slugify(qData.title)}.md`, lines.join("\n"));
    } catch (err) {
      console.error("Failed to export quiz:", err);
    }
  };

  const handleExportResults = () => {
    if (!activeQuiz || !quizResult) return;
    const lines = [
      `# ${activeQuiz.title} — Quiz Result`,
      `Score: ${quizResult.score}% (${quizResult.correctCount}/${quizResult.totalQuestions} correct)`,
      "",
    ];

    quizResult.results.forEach((item, idx) => {
      lines.push(`## ${idx + 1}. ${item.question}`);
      lines.push(`Status: ${item.isCorrect ? "Correct" : "Incorrect"}`);
      if (item.type === "short_answer") {
        lines.push(`Your Answer: ${item.studentAnswerText || "(blank)"}`);
        lines.push(`Expected Answer: ${item.sampleAnswer}`);
      } else {
        lines.push(
          `Your Answer: ${item.selectedIndex >= 0 ? item.options[item.selectedIndex] : "(not answered)"}`
        );
        lines.push(`Correct Answer: ${item.options[item.correctIndex]}`);
      }
      if (item.mistakeAnalysis) {
        lines.push(`Why It Was Wrong: ${item.mistakeAnalysis.whyWrong}`);
        lines.push(`Explanation: ${item.mistakeAnalysis.explanation}`);
        lines.push(`Example: ${item.mistakeAnalysis.example}`);
      } else if (item.explanation) {
        lines.push(`Explanation: ${item.explanation}`);
      }
      lines.push("");
    });

    downloadTextFile(`${slugify(activeQuiz.title)}-result.md`, lines.join("\n"));
  };

  const filteredQuizzes = quizzes.filter((q) => {
    const matchesSearch = q.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesDiff =
      difficultyFilter === "All" || q.difficulty === difficultyFilter;
    return matchesSearch && matchesDiff;
  });

  const isQuestionAnswered = (ans) =>
    typeof ans === "number" ? ans >= 0 : Boolean(String(ans || "").trim());

  const answeredCount = answers.filter(isQuestionAnswered).length;
  const currentQuestion = activeQuiz?.questions?.[currentIndex];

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

          <h1 className="mt-1 text-3xl font-bold tracking-tight">Quizzes</h1>

          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Test your knowledge with multiple-choice & short-answer quizzes and
            instant mistake explanations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="flex w-fit items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--primary)]/20 transition hover:-translate-y-0.5 hover:bg-[var(--primary-hover)]"
        >
          <FiPlus size={17} />
          Create Quiz
        </button>
      </motion.div>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <QuizStat
          icon={<FiTarget size={20} />}
          title="Quizzes Completed"
          value={loading ? "—" : String(stats.completedCount)}
          text={`${quizzes.length} total available`}
        />

        <QuizStat
          icon={<FiAward size={20} />}
          title="Average Score"
          value={loading ? "—" : `${stats.averageScore}%`}
          text="Across completed quizzes"
        />

        <QuizStat
          icon={<FiTrendingUp size={20} />}
          title="Best Score"
          value={loading ? "—" : `${stats.bestScore}%`}
          text={stats.bestQuizTitle}
        />
      </section>

      {/* Quiz List */}
      <section className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 sm:p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold">Available Quizzes</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Choose a quiz and start practicing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <FiSearch
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search quizzes..."
                className="h-10 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] pl-9 pr-3 text-xs outline-none focus:border-[var(--primary)]"
              />
            </div>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="h-10 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 text-xs text-[var(--text-secondary)] outline-none focus:border-[var(--primary)]"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        {filteredQuizzes.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredQuizzes.map((quiz, index) => (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -2 }}
                className="rounded-2xl border border-[var(--border-color)] p-5 transition hover:border-[#6C63FF]/30 hover:bg-[var(--bg-card-hover)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#6C63FF]/10 text-[#8B83FF]">
                    <FiTarget size={20} />
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                        quiz.status === "New"
                          ? "bg-[#00D1FF]/10 text-[#22D3EE]"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {quiz.status}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleExportQuiz(quiz.id)}
                      title="Export quiz (.md)"
                      aria-label="Export quiz"
                      className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)]"
                    >
                      <FiDownload size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteQuiz(quiz.id)}
                      aria-label="Delete quiz"
                      className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </div>

                <h3 className="mt-5 text-base font-bold">{quiz.title}</h3>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--text-muted)]">
                  <span>{quiz.questionsCount} questions</span>

                  <span className="flex items-center gap-1">
                    <FiClock size={13} />
                    {quiz.time}
                  </span>

                  <span>{quiz.difficulty}</span>

                  <span className="capitalize">
                    {quiz.questionFormat === "short_answer"
                      ? "Short Answer"
                      : quiz.questionFormat === "mcq"
                        ? "MCQ"
                        : "MCQ + Short Answer"}
                  </span>

                  {quiz.attemptsCount > 0 && (
                    <span>
                      {quiz.attemptsCount} attempt
                      {quiz.attemptsCount === 1 ? "" : "s"}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-color)] pt-4">
                  <div className="flex gap-6">
                    <div>
                      <p className="text-[10px] text-[var(--text-muted)]">
                        Last score
                      </p>
                      <p className="mt-1 text-sm font-bold">{quiz.score}</p>
                    </div>
                    {quiz.bestScore !== null && quiz.bestScore !== undefined && (
                      <div>
                        <p className="text-[10px] text-[var(--text-muted)]">
                          Best
                        </p>
                        <p className="mt-1 text-sm font-bold text-emerald-400">
                          {quiz.bestScore}%
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {quiz.status === "Completed" &&
                      (quiz.hasSavedResult || readCachedQuizResult(quiz.id)) && (
                        <button
                          type="button"
                          onClick={() => openSavedResult(quiz)}
                          className="rounded-lg border border-[var(--border-color)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
                        >
                          View Result
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() => openQuizRunner(quiz.id)}
                      className="flex items-center gap-2 rounded-lg bg-[var(--primary)]/10 px-3 py-2 text-xs font-semibold text-[var(--primary)] transition hover:bg-[var(--primary)]/20"
                    >
                      {quiz.status === "New" ? "Start Quiz" : "Retake"}
                      <FiArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border-color)] p-10 text-center">
            <p className="text-sm font-semibold">
              {quizzes.length === 0 ? "No quizzes yet" : "No matching quizzes"}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {quizzes.length === 0
                ? 'Click "Create Quiz" to generate an AI-powered practice quiz from a topic or your study materials.'
                : "Try a different search term or difficulty filter."}
            </p>
          </div>
        )}
      </section>

      {/* CREATE QUIZ MODAL */}
      <AnimatePresence>
        {isCreateOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !creating) {
                setIsCreateOpen(false);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="w-full max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
                <div>
                  <h2 className="text-lg font-bold">Generate AI Quiz</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Create a quiz from your materials or any topic
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => !creating && setIsCreateOpen(false)}
                  className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)]"
                >
                  <FiX size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateQuiz} className="mt-5 space-y-4">
                {createError && (
                  <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                    {createError}
                  </p>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    From Study Material (Optional)
                  </label>
                  <select
                    value={materialId}
                    onChange={(e) => {
                      setMaterialId(e.target.value);
                      const chosen = materials.find(
                        (m) => m.id === e.target.value
                      );
                      if (chosen && !quizTitle) {
                        setQuizTitle(`${chosen.title} Quiz`);
                      }
                    }}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[var(--primary)]"
                  >
                    <option value="">None (use custom topic)</option>
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title} ({m.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Quiz Title
                  </label>
                  <input
                    type="text"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="e.g. React Hooks Mastery"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Topic / Focus Area
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. useEffect dependencies, memoization, custom hooks"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                      Format
                    </label>
                    <select
                      value={questionFormat}
                      onChange={(e) => setQuestionFormat(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[var(--primary)]"
                    >
                      <option value="mixed">Mixed (MCQ + Short)</option>
                      <option value="mcq">Multiple Choice</option>
                      <option value="short_answer">Short Answer</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                      Difficulty
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[var(--primary)]"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                      Questions
                    </label>
                    <select
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(Number(e.target.value))}
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[var(--primary)]"
                    >
                      <option value={5}>5 Questions</option>
                      <option value={10}>10 Questions</option>
                      <option value={15}>15 Questions</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    disabled={creating}
                    onClick={() => setIsCreateOpen(false)}
                    className="rounded-xl border border-[var(--border-color)] px-4 py-2.5 text-xs font-semibold hover:bg-[var(--bg-card-hover)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
                  >
                    {creating ? "Generating..." : "Generate & Start"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ACTIVE QUIZ MODAL */}
      <AnimatePresence>
        {activeQuiz && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-color)] px-6 py-4">
                <div>
                  <h2 className="text-base font-bold">{activeQuiz.title}</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {quizResult
                      ? `Score: ${quizResult.score}% (${quizResult.correctCount}/${quizResult.totalQuestions} correct)`
                      : `Question ${currentIndex + 1} of ${activeQuiz.questions.length} • ${answeredCount} answered`}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {!quizResult && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        secondsLeft < 60
                          ? "bg-red-500/10 text-red-400"
                          : "bg-[#6C63FF]/10 text-[#9B94FF]"
                      }`}
                    >
                      <FiClock size={13} />
                      {formatTimer(secondsLeft)}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveQuiz(null);
                      setQuizResult(null);
                    }}
                    className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)]"
                  >
                    <FiX size={18} />
                  </button>
                </div>
              </div>

              {/* Progress + Question Navigator */}
              {!quizResult && (
                <div className="border-b border-[var(--border-color)] px-6 py-3">
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] to-[#00D1FF] transition-all"
                      style={{
                        width: `${
                          activeQuiz.questions.length > 0
                            ? Math.round(
                                (answeredCount / activeQuiz.questions.length) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {activeQuiz.questions.map((q, idx) => {
                      const isAnswered = isQuestionAnswered(answers[idx]);
                      const isCurrent = idx === currentIndex;
                      return (
                        <button
                          key={q.id || idx}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`h-7 w-7 rounded-lg text-[11px] font-semibold transition ${
                            isCurrent
                              ? "bg-[var(--primary)] text-white"
                              : isAnswered
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "border border-[var(--border-color)] text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)]"
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-6">
                {quizResult ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-[#6C63FF]/20 bg-[#6C63FF]/10 p-5 text-center">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#9B94FF]">
                        Quiz Complete
                      </p>
                      <p className="mt-2 text-4xl font-bold">
                        {quizResult.score}%
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        You answered {quizResult.correctCount} out of{" "}
                        {quizResult.totalQuestions} correctly.
                      </p>
                    </div>

                    {quizResult.results.map((item, idx) => (
                      <div
                        key={item.questionId || idx}
                        className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4"
                      >
                        <div className="flex items-start gap-2.5">
                          {item.isCorrect ? (
                            <FiCheckCircle
                              size={18}
                              className="mt-0.5 shrink-0 text-emerald-400"
                            />
                          ) : (
                            <FiXCircle
                              size={18}
                              className="mt-0.5 shrink-0 text-red-400"
                            />
                          )}
                          <div className="flex-1 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold">
                                {idx + 1}. {item.question}
                              </p>
                              <span className="rounded-md bg-[var(--bg-card)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                                {item.type === "short_answer"
                                  ? "Short Answer"
                                  : "MCQ"}
                              </span>
                            </div>

                            {item.type === "short_answer" ? (
                              <div className="space-y-1 text-xs">
                                <p
                                  className={
                                    item.isCorrect
                                      ? "text-emerald-400"
                                      : "text-red-400"
                                  }
                                >
                                  Your answer:{" "}
                                  {item.studentAnswerText || "(No answer)"}
                                </p>
                                <p className="text-emerald-400">
                                  Expected answer: {item.sampleAnswer}
                                </p>
                                {item.feedback && (
                                  <p className="text-[var(--text-secondary)]">
                                    {item.feedback}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-1 text-xs">
                                <p className="text-emerald-400">
                                  Correct answer:{" "}
                                  {item.options[item.correctIndex]}
                                </p>
                                {!item.isCorrect && (
                                  <p className="text-red-400">
                                    Your answer:{" "}
                                    {item.selectedIndex >= 0
                                      ? item.options[item.selectedIndex]
                                      : "(Not answered)"}
                                  </p>
                                )}
                              </div>
                            )}

                            {!item.isCorrect && item.mistakeAnalysis && (
                              <div className="mt-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 font-bold text-amber-400">
                                    <FiAlertCircle size={13} />
                                    Explain My Mistake
                                  </div>
                                  {item.mistakeAnalysis.source !== "gemini" && (
                                    <button
                                      type="button"
                                      disabled={explainingId === item.questionId}
                                      onClick={() => handleDeepExplainMistake(item)}
                                      className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-300 transition hover:bg-amber-500/20 disabled:opacity-50"
                                    >
                                      {explainingId === item.questionId
                                        ? "Asking Gemini..."
                                        : "Deep-Dive with AI"}
                                    </button>
                                  )}
                                </div>
                                <p className="mt-1.5 leading-5 text-[var(--text-secondary)]">
                                  <strong className="text-[var(--text-primary)]">
                                    Why it&apos;s wrong:{" "}
                                  </strong>
                                  {item.mistakeAnalysis.whyWrong}
                                </p>
                                <p className="mt-1 leading-5 text-[var(--text-secondary)]">
                                  <strong className="text-[var(--text-primary)]">
                                    Why the right answer works:{" "}
                                  </strong>
                                  {item.mistakeAnalysis.explanation}
                                </p>
                                <p className="mt-1 leading-5 text-[var(--text-muted)]">
                                  <strong className="text-[var(--text-primary)]">
                                    Example:{" "}
                                  </strong>
                                  {item.mistakeAnalysis.example}
                                </p>
                              </div>
                            )}

                            {item.isCorrect && item.explanation && (
                              <p className="text-xs text-[var(--text-muted)]">
                                {item.explanation}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>
                    <div className="mb-3 inline-flex rounded-lg bg-[#6C63FF]/10 px-2.5 py-1 text-[10px] font-semibold text-[#9B94FF]">
                      {currentQuestion?.type === "short_answer"
                        ? "Short Answer Question"
                        : "Multiple Choice Question"}
                    </div>

                    <p className="text-base font-semibold leading-7">
                      {currentQuestion?.question}
                    </p>

                    {currentQuestion?.type === "short_answer" ? (
                      <div className="mt-5">
                        <textarea
                          rows={4}
                          value={
                            typeof answers[currentIndex] === "string"
                              ? answers[currentIndex]
                              : ""
                          }
                          onChange={(e) =>
                            handleShortAnswerChange(e.target.value)
                          }
                          placeholder="Write your concise answer in 1–3 sentences..."
                          className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--primary)]"
                        />
                      </div>
                    ) : (
                      <div className="mt-5 space-y-3">
                        {currentQuestion?.options.map((option, idx) => {
                          const isSelected = answers[currentIndex] === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSelectOption(idx)}
                              className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm transition ${
                                isSelected
                                  ? "border-[var(--primary)] bg-[var(--primary)]/10 font-semibold text-[var(--text-primary)]"
                                  : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]"
                              }`}
                            >
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${
                                  isSelected
                                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                                    : "border-[var(--border-color)]"
                                }`}
                              >
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span>{option}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-color)] px-6 py-4">
                {quizResult ? (
                  <div className="flex w-full flex-wrap justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleExportResults}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] px-4 py-2.5 text-xs font-semibold hover:bg-[var(--bg-card-hover)]"
                    >
                      <FiDownload size={13} />
                      Export Results
                    </button>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => openQuizRunner(activeQuiz.id)}
                        className="rounded-xl border border-[var(--border-color)] px-4 py-2.5 text-xs font-semibold hover:bg-[var(--bg-card-hover)]"
                      >
                        Retake Quiz
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveQuiz(null);
                          setQuizResult(null);
                        }}
                        className="rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--primary-hover)]"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                      className="rounded-xl border border-[var(--border-color)] px-4 py-2.5 text-xs font-semibold hover:bg-[var(--bg-card-hover)] disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <div className="flex items-center gap-2">
                      {currentIndex < activeQuiz.questions.length - 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCurrentIndex((i) =>
                              Math.min(activeQuiz.questions.length - 1, i + 1)
                            )
                          }
                          className="rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--primary-hover)]"
                        >
                          Next
                        </button>
                      )}

                      {(currentIndex === activeQuiz.questions.length - 1 ||
                        answeredCount === activeQuiz.questions.length) && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleSubmitQuiz}
                          className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
                        >
                          {submitting ? "Grading..." : "Submit Quiz"}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
      <p className="mt-1 truncate text-[11px] text-emerald-400">{text}</p>
    </motion.div>
  );
};

export default Quizzes;
