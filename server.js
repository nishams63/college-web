const express = require("express");
const path = require("path");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON request bodies (with a small size limit)
app.use(express.json({ limit: "100kb" }));

// Simple email validation pattern
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Helper to restrict sensitive demo endpoints to localhost requests only
function isLocalRequest(req) {
  const remoteAddress = req.socket.remoteAddress || "";
  return (
    remoteAddress === "127.0.0.1" ||
    remoteAddress === "::1" ||
    remoteAddress === "::ffff:127.0.0.1"
  );
}

// Serve ONLY the four HTML pages so server.js, database.js, and college.db are never exposed
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/index.html", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/about.html", (req, res) => {
  res.sendFile(path.join(__dirname, "about.html"));
});

app.get("/courses.html", (req, res) => {
  res.sendFile(path.join(__dirname, "courses.html"));
});

app.get("/contact.html", (req, res) => {
  res.sendFile(path.join(__dirname, "contact.html"));
});

// GET /api/health - Check that the server is running
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "College website backend is running."
  });
});

// POST /api/contact - Validate and save a contact form message to SQLite
app.post("/api/contact", (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  // Validate required fields
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: "Please fill in all required fields."
    });
  }

  // Validate email format
  if (!emailPattern.test(email)) {
    return res.status(400).json({
      success: false,
      error: "Please enter a valid email address."
    });
  }

  // Basic length checks
  if (name.length > 100 || email.length > 150 || message.length > 2000) {
    return res.status(400).json({
      success: false,
      error: "Input exceeds maximum allowed length."
    });
  }

  // Insert message using a parameterized query to prevent SQL injection
  const sql = "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)";
  db.run(sql, [name, email, message], function (err) {
    if (err) {
      console.error("Database insert error:", err.message);
      return res.status(500).json({
        success: false,
        error: "Failed to save message. Please try again."
      });
    }

    res.status(201).json({
      success: true,
      message: "Message submitted successfully!",
      id: this.lastID
    });
  });
});

// GET /api/messages - Retrieve submitted messages (local requests only)
app.get("/api/messages", (req, res) => {
  if (!isLocalRequest(req)) {
    return res.status(403).json({
      success: false,
      error: "Access restricted to local requests."
    });
  }

  const sql =
    "SELECT id, name, email, message, created_at FROM messages ORDER BY id DESC";
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Database query error:", err.message);
      return res.status(500).json({
        success: false,
        error: "Failed to retrieve messages."
      });
    }

    res.json({
      success: true,
      count: rows.length,
      messages: rows
    });
  });
});

// Handle unknown routes (404)
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({
      success: false,
      error: "API endpoint not found."
    });
  }
  res.status(404).send("404 - Page not found");
});

// Global error handler (handles invalid JSON and unexpected server errors)
app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      error: "Invalid JSON format in request body."
    });
  }

  console.error("Unexpected server error:", err);
  res.status(500).json({
    success: false,
    error: "Something went wrong on the server."
  });
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});

// Gracefully close the SQLite database when stopping the server
process.on("SIGINT", () => {
  db.close(() => {
    console.log("Database connection closed.");
    process.exit(0);
  });
});
