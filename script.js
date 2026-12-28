// Key names used to save tasks and theme choice in localStorage
const STORAGE_KEY = "myDailyTasks";
const THEME_KEY = "myDailyTasksTheme";

// Grab the HTML elements we need to interact with
const welcomeMessage = document.getElementById("welcome-message");
const themeToggle = document.getElementById("theme-toggle");
const resetCompletedBtn = document.getElementById("reset-completed-btn");
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const formError = document.getElementById("form-error");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const progressText = document.getElementById("progress-text");
const progressPercent = document.getElementById("progress-percent");
const progressTrack = document.getElementById("progress-track");
const progressFill = document.getElementById("progress-fill");

// Load any saved tasks when the page opens
let tasks = loadTasks();

// Set a friendly greeting based on the current time of day
function updateWelcomeMessage() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    welcomeMessage.textContent = "Good morning! Ready for today?";
  } else if (hour >= 12 && hour < 17) {
    welcomeMessage.textContent = "Good afternoon! Keep up the great pace.";
  } else if (hour >= 17 && hour < 21) {
    welcomeMessage.textContent = "Good evening! Let's wrap up your day.";
  } else {
    welcomeMessage.textContent = "Welcome back! Plan your next steps.";
  }
}

// Read the saved light/dark theme from localStorage
function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    return "light";
  }
}

// Apply light or dark theme to the page and update the button label
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = isDark ? "☀️ Light" : "🌙 Dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

// Switch between light and dark mode and remember the choice
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);

  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (error) {
    // Theme still switches while the tab stays open
  }
}

// Read tasks from the browser's localStorage and skip any broken entries
function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (task) =>
        task !== null &&
        typeof task === "object" &&
        typeof task.id === "string" &&
        task.id.trim().length > 0 &&
        typeof task.text === "string" &&
        task.text.trim().length > 0 &&
        typeof task.completed === "boolean"
    );
  } catch (error) {
    return [];
  }
}

// Save the current tasks list to localStorage
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // If storage is unavailable, the app still works while the tab is open
  }
}

// Add a new task to the top of the list
function addTask(text) {
  const cleanText = text.trim();
  if (!cleanText) return;

  const newTask = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
    text: cleanText,
    completed: false
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

// Toggle a task between completed and not completed
function toggleTask(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

// Remove a task by its ID
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

// Uncheck all completed tasks so they become active again
function resetCompletedTasks() {
  tasks = tasks.map((task) => ({ ...task, completed: false }));
  saveTasks();
  renderTasks();
}

// Update the progress text, progress bar, and reset button state
function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  const label = total === 1 ? "task" : "tasks";

  progressText.textContent = `${completed} of ${total} ${label} completed`;
  progressPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  progressTrack.setAttribute("aria-valuenow", String(percent));
  resetCompletedBtn.disabled = completed === 0;
}

// Draw all tasks on the page
function renderTasks() {
  taskList.innerHTML = "";

  // Show or hide the "No tasks yet" message
  emptyState.hidden = tasks.length > 0;

  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = task.completed ? "task-item completed" : "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.id = `task-${task.id}`;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const textLabel = document.createElement("label");
    textLabel.className = "task-text";
    textLabel.htmlFor = checkbox.id;
    textLabel.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "\u00D7";
    deleteButton.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(checkbox, textLabel, deleteButton);
    taskList.appendChild(item);
  });

  updateProgress();
}

// Hide the error message as soon as the user starts typing again
taskInput.addEventListener("input", () => {
  formError.hidden = true;
});

// Run when the user clicks "Add" or presses Enter
taskForm.addEventListener("submit", (event) => {
  event.preventDefault(); // Stops the page from refreshing

  if (!taskInput.value.trim()) {
    formError.hidden = false;
    taskInput.value = "";
    taskInput.focus();
    return;
  }

  formError.hidden = true;
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

// Listen for clicks on the dark/light toggle and reset buttons
themeToggle.addEventListener("click", toggleTheme);
resetCompletedBtn.addEventListener("click", resetCompletedTasks);

// Set up the greeting, saved theme, and saved tasks when the page loads
updateWelcomeMessage();
applyTheme(loadTheme());
renderTasks();
