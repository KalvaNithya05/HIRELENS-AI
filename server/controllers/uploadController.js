const path = require("path");

exports.uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file provided for upload.",
      });
    }

    const url = `/uploads/${req.file.filename}`;
    return res.status(201).json({
      success: true,
      url,
      message: "Video uploaded successfully.",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload video.",
      error: error.message,
    });
  }
};
