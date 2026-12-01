import mongoose from "mongoose";

const aiSummarySchema = new mongoose.Schema(
  {
    mode: {
      type: String,
      enum: ["normal", "exam", "viva"],
      default: "normal",
    },
    overview: { type: String, default: "" },
    keyPoints: { type: [String], default: [] },
    qaList: {
      type: [
        {
          question: { type: String, required: true },
          answer: { type: String, required: true },
        },
      ],
      default: [],
    },
    studyTips: { type: [String], default: [] },
    source: { type: String, enum: ["gemini", "fallback"], default: "fallback" },
    generatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const materialSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "Study material",
      trim: true,
    },
    type: {
      type: String,
      enum: ["PDF", "DOC", "DOCX", "TEXT"],
      required: true,
    },
    size: {
      type: String,
      default: "0 B",
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["Ready", "AI Ready", "AI Processing"],
      default: "Ready",
    },
    studyMode: {
      type: String,
      enum: ["normal", "exam", "viva"],
      default: "normal",
    },
    icon: {
      type: String,
      default: "📄",
    },
    fileUrl: {
      type: String,
      default: null,
    },
    storedFileName: {
      type: String,
      default: null,
    },
    content: {
      type: String,
      default: "",
    },
    aiSummary: {
      type: aiSummarySchema,
      default: null,
    },
    lastStudiedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Material = mongoose.model("Material", materialSchema);

export default Material;

