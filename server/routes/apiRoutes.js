const express = require("express");
const router = express.Router();
const { getStatus } = require("../controllers/exampleController");
const candidateRoutes = require("./candidateRoutes");
const responseRoutes = require("./responseRoutes");
const eventRoutes = require("./eventRoutes");
const uploadRoutes = require("./uploadRoutes");

// API endpoint examples. Add new routes here as the backend grows.
router.get("/status", getStatus);

// Candidate management routes
router.use("/candidates", candidateRoutes);

// Interview response routes
router.use("/responses", responseRoutes);

// Timeline event routes
router.use("/events", eventRoutes);

// File upload route for interview video storage
router.use("/uploads", uploadRoutes);

module.exports = router;
