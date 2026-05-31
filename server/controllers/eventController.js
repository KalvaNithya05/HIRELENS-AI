const Event = require("../models/Event");

// Create a new timeline event for a candidate interview.
exports.createEvent = async (req, res) => {
  try {
    const { candidateId, eventType, timestamp, details } = req.body;

    if (!candidateId || !eventType) {
      return res.status(400).json({
        success: false,
        message: "candidateId and eventType are required.",
      });
    }

    const event = await Event.create({
      candidateId,
      eventType,
      timestamp: timestamp || Date.now(),
      details,
    });

    return res.status(201).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error("Event creation error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create event.",
      error: error.message,
    });
  }
};

// Get events filtered by candidateId.
exports.getEventsByCandidate = async (req, res) => {
  try {
    const { candidateId } = req.query;

    if (!candidateId) {
      return res.status(400).json({
        success: false,
        message: "candidateId query parameter is required.",
      });
    }

    const events = await Event.find({ candidateId }).sort({ timestamp: 1 });

    return res.json({
      success: true,
      events,
    });
  } catch (error) {
    console.error("Failed to fetch events:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load timeline events.",
      error: error.message,
    });
  }
};
