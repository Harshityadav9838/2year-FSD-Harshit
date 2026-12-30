const express = require("express");
const cors = require("cors");
const { analyzeEmail } = require("./src/analyzer");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Basic health-check route
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "PhishCheck Express server is running."
  });
});

// Main email-analysis REST API
app.post("/api/analyze", (req, res) => {
  const { emailText } = req.body || {};

  if (typeof emailText !== "string" || emailText.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide email text to analyze."
    });
  }

  if (emailText.length > 20000) {
    return res.status(413).json({
      success: false,
      message: "Email text must be 20,000 characters or fewer."
    });
  }

  const result = analyzeEmail(emailText);

  return res.json({
    success: true,
    result
  });
});

// Unknown API route
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found."
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({
    success: false,
    message: "Something went wrong on the server."
  });
});

app.listen(PORT, () => {
  console.log(`PhishCheck server running at http://localhost:${PORT}`);
});
