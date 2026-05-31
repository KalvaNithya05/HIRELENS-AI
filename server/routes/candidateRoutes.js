const express = require("express");
const router = express.Router();
const {
  createCandidate,
  getCandidates,
  getCandidateById,
  updateCandidateStatus,
  getCandidateSummary,
} = require("../controllers/candidateController");

// Create a new candidate record.
router.post("/", createCandidate);

// Dashboard summary analytics.
router.get("/summary", getCandidateSummary);

// Get all candidates for recruiter dashboard.
router.get("/", getCandidates);

// Get candidate details by ID.
router.get("/:id", getCandidateById);

// Update a candidate's status or score.
router.put("/:id", updateCandidateStatus);

module.exports = router;
