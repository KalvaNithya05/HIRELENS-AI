const mongoose = require("mongoose");

// Response model stores each answer submitted during the interview.
// It captures the question text, answer order, optional media reference, and transcript.
const responseSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    question: {
      type: String,
      required: true,
    },
    answerNumber: {
      type: Number,
      required: true,
    },
    videoUrl: {
      type: String,
    },
    transcript: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Response", responseSchema);
