const path = require("path");
const sqlite3 = require("sqlite3").verbose();

// Path to the SQLite database file inside the project folder
const dbPath = path.join(__dirname, "college.db");

// Connect to SQLite (creates college.db automatically if it does not exist)
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error connecting to SQLite database:", err.message);
  } else {
    console.log("Connected to SQLite database (college.db).");
  }
});

// Create the messages table if it does not already exist
db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    (err) => {
      if (err) {
        console.error("Error creating messages table:", err.message);
      } else {
        console.log("Messages table is ready.");
      }
    }
  );
});

module.exports = db;
