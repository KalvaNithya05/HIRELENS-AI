const express = require("express");
const router = express.Router();
const {
  createEvent,
  getEventsByCandidate,
} = require("../controllers/eventController");

// Create a new timeline event for a candidate.
router.post("/", createEvent);

// Fetch timeline events by candidateId.
router.get("/", getEventsByCandidate);

module.exports = router;
