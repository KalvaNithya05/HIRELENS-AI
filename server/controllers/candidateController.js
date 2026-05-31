const Candidate = require("../models/Candidate");

// Create a new candidate record in MongoDB.
exports.createCandidate = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
    }

    const candidate = await Candidate.create({ name, email });

    return res.status(201).json({
      success: true,
      candidate,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A candidate with that email already exists.",
      });
    }

    console.error("Candidate creation error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create candidate.",
      error: error.message,
    });
  }
};

// Retrieve all candidates for the dashboard.
exports.getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });

    return res.json({
      success: true,
      candidates,
    });
  } catch (error) {
    console.error("Failed to fetch candidates:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load candidates.",
      error: error.message,
    });
  }
};

// Retrieve a single candidate by ID.
exports.getCandidateById = async (req, res) => {
  try {
    const { id } = req.params;
    const candidate = await Candidate.findById(id);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found.",
      });
    }

    return res.json({
      success: true,
      candidate,
    });
  } catch (error) {
    console.error("Failed to fetch candidate:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load candidate.",
      error: error.message,
    });
  }
};

// Update a candidate's status or score.
exports.updateCandidateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, score } = req.body;

    const updates = {};
    if (status) updates.status = status;
    if (typeof score !== "undefined") updates.score = score;

    const candidate = await Candidate.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found.",
      });
    }

    return res.json({
      success: true,
      candidate,
    });
  } catch (error) {
    console.error("Failed to update candidate:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update candidate.",
      error: error.message,
    });
  }
};

// Return dashboard analytics summary.
exports.getCandidateSummary = async (req, res) => {
  try {
    const totalCandidates = await Candidate.countDocuments();
    const completedInterviews = await Candidate.countDocuments({ status: "completed" });
    const pendingInterviews = await Candidate.countDocuments({
      status: { $in: ["in-progress", "review"] },
    });

    const avgScoreResult = await Candidate.aggregate([
      { $match: { score: { $exists: true, $ne: null } } },
      { $group: { _id: null, averageScore: { $avg: "$score" } } },
    ]);

    const averageScore = avgScoreResult[0]?.averageScore || 0;

    return res.json({
      success: true,
      summary: {
        totalCandidates,
        completedInterviews,
        pendingInterviews,
        averageScore: Number(averageScore.toFixed(2)),
      },
    });
  } catch (error) {
    console.error("Failed to compute candidate summary:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load candidate summary.",
      error: error.message,
    });
  }
};
