const mongoose = require("mongoose");

// Mongoose model for storing candidate interview information.
// Add fields as needed for resumes, video URLs, assessments, and status.
const candidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["in-progress", "completed", "review"],
      default: "in-progress",
    },
    videoUrl: {
      type: String,
    },
    score: {
      type: Number,
    },
    startedAt: {
        type: Date,
        default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Candidate", candidateSchema);
