// Controllers handle request logic and keep route definitions clean.
// Add additional controller functions for more API behavior.

exports.getStatus = (req, res) => {
  res.json({
    service: "HireLens AI Backend",
    uptime: process.uptime(),
    message: "The API is healthy and ready for use.",
  });
};
