const mongoose = require("mongoose");

// Event model captures timeline actions for a candidate interview session.
const eventSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    eventType: {
      type: String,
      required: true,
      enum: [
        "INTERVIEW_STARTED",
        "QUESTION_STARTED",
        "RECORDING_STARTED",
        "RECORDING_STOPPED",
        "ANSWER_SUBMITTED",
        "INTERVIEW_COMPLETED",
        "TAB_SWITCH",
        "WINDOW_BLUR",
        "WINDOW_FOCUS",
      ],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    details: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Event", eventSchema);
