import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["quiz", "material", "tutor", "study"],
      required: true,
    },
    icon: {
      type: String,
      default: "✨",
    },
    title: {
      type: String,
      required: true,
    },
    badge: {
      type: String,
      default: "Done",
    },
    durationMinutes: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;

