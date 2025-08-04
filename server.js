const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// ✅ MySQL Database Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Karthik@1510", // 
  database: "day_planner_db",
});

db.connect((err) => {
  if (err) {
    console.error("❌ MySQL Connection Failed:", err);
  } else {
    console.log("✅ Connected to MySQL database");
  }
});


// 🔐 USER LOGIN / REGISTER (OPTIONAL)


app.post("/register", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
    if (err) return res.status(500).json({ message: "Server error" });

    if (results.length > 0) {
      return res.status(409).json({ message: "User already exists" });
    }

    db.query("INSERT INTO users (email, password) VALUES (?, ?)", [email, password], (err) => {
      if (err) return res.status(500).json({ message: "Error registering user" });
      res.status(201).json({ message: "User registered successfully" });
    });
  });
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ? AND password = ?", [email, password], (err, results) => {
    if (err) return res.status(500).json({ message: "Server error" });

    if (results.length > 0) {
      res.json({ success: true, userEmail: email });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });
});

// ==========================
// ✅ SAVE TASKS TO DATABASE
// ==========================
app.post("/save-tasks", (req, res) => {
  const { userEmail, date, tasks } = req.body;

  if (!userEmail || !date || !Array.isArray(tasks)) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  // Optional: delete old tasks for that user and date
  db.query("DELETE FROM tasks WHERE user_email = ? AND date = ?", [userEmail, date], (err) => {
    if (err) {
      console.error("❌ Error deleting old tasks:", err);
      return res.status(500).json({ message: "Error deleting old tasks" });
    }

    const insertTaskQuery = "INSERT INTO tasks (user_email, date, text, tag) VALUES (?, ?, ?, ?)";

    tasks.forEach((task) => {
      db.query(insertTaskQuery, [userEmail, date, task.text, task.tag], (err) => {
        if (err) {
          console.error("❌ Task insert failed:", err);
        }
      });
    });

    res.json({ message: "Tasks saved successfully" });
  });
});

// ==========================
// 📥 LOAD TASKS
// ==========================
app.post("/load-tasks", (req, res) => {
  const { userEmail, date } = req.body;

  if (!userEmail || !date) {
    return res.status(400).json({ message: "Missing userEmail or date" });
  }

  db.query(
    "SELECT text, tag FROM tasks WHERE user_email = ? AND date = ?",
    [userEmail, date],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Failed to load tasks" });
      res.json(results || []);
    }
  );
});

// ==========================
// 📒 NOTES SUPPORT (optional)
// ==========================
app.post("/save-notes", (req, res) => {
  const { userEmail, date, content } = req.body;

  if (!userEmail || !date) {
    return res.status(400).json({ message: "Missing userEmail or date" });
  }

  db.query(
    "REPLACE INTO notes (user_email, date, content) VALUES (?, ?, ?)",
    [userEmail, date, content],
    (err) => {
      if (err) return res.status(500).json({ message: "Failed to save notes" });
      res.json({ message: "Notes saved successfully" });
    }
  );
});

app.post("/load-notes", (req, res) => {
  const { userEmail, date } = req.body;

  if (!userEmail || !date) {
    return res.status(400).json({ message: "Missing userEmail or date" });
  }

  db.query(
    "SELECT content FROM notes WHERE user_email = ? AND date = ?",
    [userEmail, date],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Failed to load notes" });

      res.json({ content: results[0]?.content || "" });
    }
  );
});

// ==========================
// 🚀 START SERVER
// ==========================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
