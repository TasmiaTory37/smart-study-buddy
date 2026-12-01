import mongoose from "mongoose";

const weeklyBucketSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    minutes: { type: Number, default: 0 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      default: "Student",
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    photoURL: {
      type: String,
      default: "",
    },
    accountType: {
      type: String,
      default: "Student",
    },
    preferences: {
      emailNotifications: { type: Boolean, default: true },
      studyReminder: { type: Boolean, default: true },
      weeklyReport: { type: Boolean, default: true },
      theme: { type: String, enum: ["dark", "light"], default: "dark" },
    },
    studySessionsCount: {
      type: Number,
      default: 0,
    },
    studyTimeMinutes: {
      type: Number,
      default: 0,
    },
    streakDays: {
      type: Number,
      default: 1,
    },
    bestStreakDays: {
      type: Number,
      default: 1,
    },
    lastStudyDate: {
      type: Date,
      default: null,
    },
    weeklyActivity: {
      type: [weeklyBucketSchema],
      default: () => [
        { day: "Mon", minutes: 0 },
        { day: "Tue", minutes: 0 },
        { day: "Wed", minutes: 0 },
        { day: "Thu", minutes: 0 },
        { day: "Fri", minutes: 0 },
        { day: "Sat", minutes: 0 },
        { day: "Sun", minutes: 0 },
      ],
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;

