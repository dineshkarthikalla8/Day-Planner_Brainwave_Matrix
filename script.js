document.addEventListener("DOMContentLoaded", () => {
  const taskInput = document.getElementById("taskInput");
  const taskTag = document.getElementById("taskTag");
  const filterTag = document.getElementById("filterTag");
  const taskList = document.getElementById("taskList");
  const notesInput = document.getElementById("notesInput");
  const notesDateLabel = document.getElementById("notesDateLabel");
  const datePicker = document.getElementById("datePicker");
  const saveAllBtn = document.getElementById("saveAllBtn");
  const viewHistoryBtn = document.getElementById("viewHistoryBtn");
  const notesModal = document.getElementById("notesModal");
  const notesHistoryContent = document.getElementById("notesHistoryContent");
  const closeModal = document.getElementById("closeModal");
  const darkToggle = document.getElementById("toggleDarkMode");
  const logoutBtn = document.getElementById("logoutBtn");

  const loadDate = () => {
    const today = new Date().toISOString().split("T")[0];
    datePicker.value = today;
    notesDateLabel.textContent = today;
    loadTasks(today);
    loadNotes(today);
  };

  const saveTasks = (date, tasks) => {
    localStorage.setItem(`tasks-${date}`, JSON.stringify(tasks));
  };

  const loadTasks = (date) => {
    taskList.innerHTML = "";
    const filter = filterTag.value;
    const tasks = JSON.parse(localStorage.getItem(`tasks-${date}`)) || [];

    tasks
      .filter(task => filter === "All" || task.tag === filter)
      .forEach((task, index) => {
        const li = document.createElement("li");
        li.textContent = `${task.text} (${task.tag})`;

        const btn = document.createElement("button");
        btn.textContent = "🗑️";
        btn.classList.add("btn", "red");
        btn.onclick = () => {
          tasks.splice(index, 1);
          saveTasks(date, tasks);
          loadTasks(date);
        };

        li.appendChild(btn);
        taskList.appendChild(li);
      });
  };

  const loadNotes = (date) => {
    notesInput.value = localStorage.getItem(`notes-${date}`) || "";
  };

  datePicker.addEventListener("change", () => {
    const date = datePicker.value;
    notesDateLabel.textContent = date;
    loadTasks(date);
    loadNotes(date);
  });

  filterTag.addEventListener("change", () => {
    loadTasks(datePicker.value);
  });

  saveAllBtn.addEventListener("click", () => {
    const date = datePicker.value;
    const text = taskInput.value.trim();
    const tag = taskTag.value;

    if (text) {
      const tasks = JSON.parse(localStorage.getItem(`tasks-${date}`)) || [];
      tasks.push({ text, tag });
      saveTasks(date, tasks);
      taskInput.value = "";
      taskTag.value = "General";
    }

    localStorage.setItem(`notes-${date}`, notesInput.value.trim());
    alert("✅ Tasks & Notes saved!");
    loadTasks(date);
  });

  viewHistoryBtn.addEventListener("click", () => {
    notesHistoryContent.innerHTML = "";
    const allDates = new Set();

    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("notes-") || key.startsWith("tasks-")) {
        const date = key.split("-").slice(1).join("-");
        allDates.add(date);
      }
    });

    if (allDates.size === 0) {
      notesHistoryContent.innerHTML = "<p>No notes or tasks saved yet.</p>";
      notesModal.style.display = "block";
      return;
    }

    Array.from(allDates).sort().reverse().forEach(date => {
      const note = localStorage.getItem(`notes-${date}`) || "No notes";
      const tasks = JSON.parse(localStorage.getItem(`tasks-${date}`)) || [];

      const div = document.createElement("div");
      div.className = "note-history-card";
      div.innerHTML = `
        <h4>📅 ${date}</h4>
        <p><strong>🗒️ Notes:</strong><br>${note.replace(/\n/g, "<br>")}</p>
        <p><strong>📋 Tasks:</strong><br>
          ${tasks.length ? tasks.map(t => `✅ [${t.tag}] ${t.text}`).join("<br>") : "No tasks"}
        </p>
        <button class="btn small delete-history-btn" data-date="${date}">🗑️ Delete</button>
      `;
      notesHistoryContent.appendChild(div);
    });

    notesModal.style.display = "block";
  });

  notesHistoryContent.addEventListener("click", (e) => {
    if (e.target.classList.contains("delete-history-btn")) {
      const date = e.target.getAttribute("data-date");
      const confirmDelete = confirm(`Delete notes and tasks for ${date}?`);
      if (confirmDelete) {
        localStorage.removeItem(`notes-${date}`);
        localStorage.removeItem(`tasks-${date}`);
        e.target.parentElement.remove();
      }
    }
  });

  closeModal.addEventListener("click", () => {
    notesModal.style.display = "none";
  });

  darkToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("dark-mode", document.body.classList.contains("dark-mode"));
  });

  if (localStorage.getItem("dark-mode") === "true") {
    document.body.classList.add("dark-mode");
  }

  logoutBtn.addEventListener("click", () => {
    window.location.href = "login.html";
  });

  loadDate();
});
const userEmail = localStorage.getItem("userEmail");

const loadTasks = async (date) => {
  const res = await fetch("http://localhost:3000/load-tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userEmail, date })
  });
  const tasks = await res.json();
  // populate taskList with `tasks`
};

const saveTasks = async (date, tasks) => {
  await fetch("http://localhost:3000/save-tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userEmail, date, tasks })
  });
};

const loadNotes = async (date) => {
  const res = await fetch("http://localhost:3000/load-notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userEmail, date })
  });
  const data = await res.json();
  notesInput.value = data.content || "";
};

const saveNotes = async (date, content) => {
  await fetch("http://localhost:3000/save-notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userEmail, date, content })
  });
};
