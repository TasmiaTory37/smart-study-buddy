import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import Quiz from "../models/Quiz.js";
import Material from "../models/Material.js";
import {
  evaluateShortAnswer,
  explainMistake,
  generateQuizQuestions,
} from "../services/aiService.js";
import { recordStudyActivity } from "../utils/studyStats.js";

const router = Router();

router.use(requireAuth);

function serializeQuizSummary(quiz) {
  return {
    id: quiz._id,
    title: quiz.title,
    materialId: quiz.materialId,
    questionsCount: quiz.questions.length,
    questionFormat: quiz.questionFormat || "mixed",
    time: `${quiz.timeLimitMinutes} min`,
    timeLimitMinutes: quiz.timeLimitMinutes,
    score: quiz.lastScore !== null ? `${quiz.lastScore}%` : "Not attempted",
    lastScore: quiz.lastScore,
    bestScore: quiz.bestScore,
    status: quiz.status,
    difficulty: quiz.difficulty,
    attemptsCount: quiz.attemptsCount,
    hasSavedResult: Boolean(
      quiz.lastResult &&
        (quiz.lastResult.submittedAt || Array.isArray(quiz.lastResult.results))
    ),
    createdAt: quiz.createdAt,
  };
}

/**
 * List quizzes and aggregate quiz stats for the user.
 */
router.get("/", async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user._id })
      .select(
        "title materialId questionFormat timeLimitMinutes status lastScore bestScore difficulty attemptsCount createdAt questions._id lastResult.submittedAt"
      )
      .sort({
        createdAt: -1,
      });

    const completed = quizzes.filter((q) => q.status === "Completed");
    const averageScore =
      completed.length > 0
        ? Math.round(
            completed.reduce((sum, q) => sum + (q.lastScore || 0), 0) /
              completed.length
          )
        : 0;

    let bestQuiz = null;
    for (const q of completed) {
      const candidate = q.bestScore ?? q.lastScore ?? 0;
      if (
        !bestQuiz ||
        candidate > (bestQuiz.bestScore ?? bestQuiz.lastScore ?? 0)
      ) {
        bestQuiz = q;
      }
    }

    res.json({
      stats: {
        completedCount: completed.length,
        totalCount: quizzes.length,
        averageScore,
        bestScore: bestQuiz
          ? (bestQuiz.bestScore ?? bestQuiz.lastScore ?? 0)
          : 0,
        bestQuizTitle: bestQuiz ? bestQuiz.title : "No quizzes completed yet",
      },
      quizzes: quizzes.map(serializeQuizSummary),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Generate a new AI quiz (MCQ, short-answer, or mixed) from a material or topic.
 */
router.post("/generate", async (req, res, next) => {
  try {
    const {
      title = "",
      topic = "",
      materialId = null,
      difficulty = "Medium",
      numQuestions = 5,
      questionFormat = "mixed",
    } = req.body || {};

    let material = null;
    if (materialId) {
      material = await Material.findOne({
        _id: materialId,
        userId: req.user._id,
      });
    }

    const resolvedTitle =
      String(title).trim() ||
      (material ? `${material.title} Quiz` : String(topic).trim());

    if (!resolvedTitle) {
      return res.status(400).json({
        message: "Please provide a quiz title, topic, or study material.",
      });
    }

    const validDifficulty = ["Easy", "Medium", "Hard"].includes(difficulty)
      ? difficulty
      : "Medium";
    const validFormat = ["mixed", "mcq", "short_answer"].includes(
      questionFormat
    )
      ? questionFormat
      : "mixed";
    const safeCount = Math.min(Math.max(Number(numQuestions) || 5, 3), 20);

    const questions = await generateQuizQuestions({
      title: resolvedTitle,
      topic: String(topic).trim() || material?.description || resolvedTitle,
      materialContent: material?.content || "",
      difficulty: validDifficulty,
      numQuestions: safeCount,
      questionFormat: validFormat,
    });

    const quiz = await Quiz.create({
      userId: req.user._id,
      materialId: material?._id || null,
      title: resolvedTitle,
      difficulty: validDifficulty,
      questionFormat: validFormat,
      timeLimitMinutes: Math.max(5, Math.round(questions.length * 2)),
      questions,
      status: "New",
    });

    res.status(201).json({
      quiz: {
        ...serializeQuizSummary(quiz),
        questions: quiz.questions.map((q) => ({
          id: q._id,
          type: q.type || "mcq",
          question: q.question,
          options: q.options || [],
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get a quiz with its questions for taking/retaking (without exposing answers).
 */
router.get("/:id", async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    res.json({
      quiz: {
        ...serializeQuizSummary(quiz),
        questions: quiz.questions.map((q) => ({
          id: q._id,
          type: q.type || "mcq",
          question: q.question,
          options: q.options || [],
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Export full quiz content (questions, reference answers, explanations) for saving/downloading.
 */
router.get("/:id/export", async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    res.json({
      quiz: {
        ...serializeQuizSummary(quiz),
        questions: quiz.questions,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get the saved last graded result for a completed quiz.
 */
router.get("/:id/result", async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    if (!quiz.lastResult) {
      return res.status(404).json({ message: "No saved result for this quiz yet." });
    }
    res.json({
      ...quiz.lastResult,
      quiz: serializeQuizSummary(quiz),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Submit quiz answers (MCQ indices and/or short-answer strings), grade them,
 * and generate "Explain My Mistake" feedback + examples for incorrect answers.
 */
router.post("/:id/submit", async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
    const totalQuestions = quiz.questions.length;

    const results = await Promise.all(
      quiz.questions.map(async (q, index) => {
        const qType = q.type || "mcq";
        const rawAnswer = answers[index];

        if (qType === "short_answer") {
          const studentAnswerText =
            typeof rawAnswer === "string" ? rawAnswer.trim() : "";
          const evaluation = await evaluateShortAnswer({
            questionDoc: q,
            studentAnswer: studentAnswerText,
          });
          const correctAnswerText = q.sampleAnswer || q.explanation;

          const mistakeAnalysis = !evaluation.isCorrect
            ? {
                whyWrong: studentAnswerText
                  ? evaluation.feedback ||
                    `Your answer ("${studentAnswerText}") missed key points from the expected response.`
                  : "No answer was submitted for this question.",
                correctAnswer: correctAnswerText,
                explanation:
                  q.explanation ||
                  `Expected answer: ${correctAnswerText}`,
                example:
                  q.example ||
                  `Review the core definition behind "${q.question}" and compare with "${correctAnswerText}".`,
                source: "instant",
              }
            : null;

          return {
            questionId: q._id,
            type: "short_answer",
            question: q.question,
            options: [],
            selectedIndex: -1,
            studentAnswerText,
            correctIndex: -1,
            sampleAnswer: correctAnswerText,
            isCorrect: evaluation.isCorrect,
            feedback: evaluation.feedback,
            explanation: q.explanation,
            example: q.example,
            mistakeAnalysis,
          };
        }

        const selectedIndex =
          typeof rawAnswer === "number" ? rawAnswer : -1;
        const isCorrect = selectedIndex === q.correctIndex;
        const studentAnswerText =
          selectedIndex >= 0 && q.options[selectedIndex]
            ? q.options[selectedIndex]
            : "";
        const correctAnswerText = q.options[q.correctIndex] || "";

        const mistakeAnalysis = !isCorrect
          ? {
              whyWrong: studentAnswerText
                ? `"${studentAnswerText}" does not match the correct principle. The right choice is "${correctAnswerText}".`
                : "No option was selected for this question.",
              correctAnswer: correctAnswerText,
              explanation:
                q.explanation ||
                `The correct answer is "${correctAnswerText}".`,
              example:
                q.example ||
                `Think of a concrete case where "${correctAnswerText}" applies directly.`,
              source: "instant",
            }
          : null;

        return {
          questionId: q._id,
          type: "mcq",
          question: q.question,
          options: q.options,
          selectedIndex,
          studentAnswerText,
          correctIndex: q.correctIndex,
          sampleAnswer: "",
          isCorrect,
          feedback: "",
          explanation: q.explanation,
          example: q.example,
          mistakeAnalysis,
        };
      })
    );

    const correctCount = results.filter((r) => r.isCorrect).length;
    const score =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    quiz.status = "Completed";
    quiz.lastScore = score;
    quiz.bestScore =
      quiz.bestScore !== null ? Math.max(quiz.bestScore, score) : score;
    quiz.attemptsCount = (quiz.attemptsCount || 0) + 1;
    quiz.lastAttemptAt = new Date();
    quiz.lastResult = {
      score,
      correctCount,
      totalQuestions,
      results,
      submittedAt: quiz.lastAttemptAt,
    };
    await quiz.save();

    const durationMinutes = Math.max(
      2,
      Math.min(120, Number(req.body?.durationMinutes) || Math.max(3, totalQuestions))
    );

    await recordStudyActivity({
      user: req.user,
      type: "quiz",
      icon: "🧠",
      title: `Completed ${quiz.title}`,
      badge: `${score}%`,
      durationMinutes,
    });

    res.json({
      score,
      correctCount,
      totalQuestions,
      results,
      quiz: serializeQuizSummary(quiz),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * On-demand "Explain My Mistake" endpoint for a specific quiz question.
 */
router.post("/:id/explain-mistake", async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    const { questionId, studentAnswer = "" } = req.body || {};
    const q = quiz.questions.id(questionId);
    if (!q) {
      return res.status(404).json({ message: "Question not found." });
    }

    const correctAnswerText =
      q.type === "short_answer"
        ? q.sampleAnswer || q.explanation
        : q.options[q.correctIndex] || "";

    const analysis = await explainMistake({
      question: q.question,
      type: q.type || "mcq",
      studentAnswerText: String(studentAnswer || ""),
      correctAnswerText,
      baseExplanation: q.explanation,
      baseExample: q.example,
    });

    res.json({ mistakeAnalysis: analysis });
  } catch (error) {
    next(error);
  }
});

/**
 * Delete a quiz.
 */
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Quiz.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    res.json({ message: "Quiz deleted." });
  } catch (error) {
    next(error);
  }
});

export default router;
