const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const apiRoutes = require("./routes/apiRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB using Mongoose
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const uploadsPath = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

// Serve uploaded assets from the uploads folder
app.use("/uploads", express.static(uploadsPath));

// API routes
app.use("/api", apiRoutes);

// Health check route
app.get("/", (req, res) => {
  res.send({ status: "ok", service: "HireLens AI backend" });
});

// 404 / Not Found handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`HireLens AI backend running on port ${PORT}`);
});
