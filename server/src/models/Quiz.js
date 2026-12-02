import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["mcq", "short_answer"],
      default: "mcq",
    },
    question: { type: String, required: true },
    options: { type: [String], default: [] },
    correctIndex: { type: Number, default: 0, min: 0 },
    sampleAnswer: { type: String, default: "" },
    keywords: { type: [String], default: [] },
    explanation: { type: String, default: "" },
    example: { type: String, default: "" },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Material",
      default: null,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },
    questionFormat: {
      type: String,
      enum: ["mixed", "mcq", "short_answer"],
      default: "mixed",
    },
    timeLimitMinutes: {
      type: Number,
      default: 15,
    },
    questions: {
      type: [questionSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ["New", "Completed"],
      default: "New",
    },
    lastScore: {
      type: Number,
      default: null,
    },
    bestScore: {
      type: Number,
      default: null,
    },
    attemptsCount: {
      type: Number,
      default: 0,
    },
    lastAttemptAt: {
      type: Date,
      default: null,
    },
    lastResult: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;
