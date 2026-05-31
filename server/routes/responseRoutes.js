const express = require("express");
const router = express.Router();
const {
  createResponse,
  getResponsesByCandidate,
} = require("../controllers/responseController");

// Create a new response for a candidate.
router.post("/", createResponse);

// Fetch responses by candidateId.
router.get("/", getResponsesByCandidate);

module.exports = router;
