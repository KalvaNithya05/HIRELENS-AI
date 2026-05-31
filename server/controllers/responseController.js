const Response = require("../models/Response");

// Create a new interview response record.
exports.createResponse = async (req, res) => {
  try {
    const { candidateId, question, answerNumber, videoUrl, transcript } = req.body;

    if (!candidateId || !question || !answerNumber) {
      return res.status(400).json({
        success: false,
        message: "candidateId, question, and answerNumber are required.",
      });
    }

    const response = await Response.create({
      candidateId,
      question,
      answerNumber,
      videoUrl,
      transcript,
    });

    return res.status(201).json({
      success: true,
      response,
    });
  } catch (error) {
    console.error("Response creation error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save interview response.",
      error: error.message,
    });
  }
};

// Get responses filtered by candidateId.
exports.getResponsesByCandidate = async (req, res) => {
  try {
    const { candidateId } = req.query;

    if (!candidateId) {
      return res.status(400).json({
        success: false,
        message: "candidateId query parameter is required.",
      });
    }

    const responses = await Response.find({ candidateId }).sort({ answerNumber: 1, createdAt: 1 });

    return res.json({
      success: true,
      responses,
    });
  } catch (error) {
    console.error("Failed to fetch responses:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load responses.",
      error: error.message,
    });
  }
};
