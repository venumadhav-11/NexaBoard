const starterTasks = [
  { id: 1, name: "Finalize homepage wireframe", project: "Website redesign", priority: "High", status: "Completed" },
  { id: 2, name: "Review landing page content", project: "Website redesign", priority: "Medium", status: "In progress" },
  { id: 3, name: "Set up project repository", project: "Mobile application", priority: "High", status: "Completed" },
  { id: 4, name: "Build authentication screens", project: "Mobile application", priority: "Medium", status: "In progress" },
  { id: 5, name: "Prepare launch campaign", project: "Marketing launch", priority: "Low", status: "To do" },
  { id: 6, name: "Create social media assets", project: "Marketing launch", priority: "Medium", status: "In progress" }
];

let tasks = JSON.parse(localStorage.getItem("nexaboard-tasks") || "null") || starterTasks;
let activeFilter = "all";
let editingId = null;
let editingNoteId = null;
let notes = JSON.parse(localStorage.getItem("nexaboard-notes") || "null") || [
  { id: 101, title: "Deployment reminder", body: "After testing locally, push the latest code to GitHub before starting the AWS deployment.", updatedAt: new Date().toISOString() },
  { id: 102, title: "Project ideas", body: "Explore Docker image builds, AWS ECR, EC2 deployment and automated CI/CD in future versions.", updatedAt: new Date().toISOString() }
];

const taskList = document.getElementById("taskList");
const modal = document.getElementById("taskModal");
const form = document.getElementById("taskForm");
const toast = document.getElementById("toast");
const noteModal = document.getElementById("noteModal");
const noteForm = document.getElementById("noteForm");

function saveTasks() {
  localStorage.setItem("nexaboard-tasks", JSON.stringify(tasks));
  render();
}

function render() {
  renderNotes();
  const completed = tasks.filter(t => t.status === "Completed").length;
  const pending = tasks.length - completed;
  const rate = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  document.getElementById("totalTasks").textContent = String(tasks.length).padStart(2, "0");
  document.getElementById("completedTasks").textContent = String(completed).padStart(2, "0");
  document.getElementById("pendingTasks").textContent = String(pending).padStart(2, "0");
  document.getElementById("completionRate").textContent = rate;
  document.getElementById("progressBar").style.width = rate + "%";
  document.getElementById("navTaskCount").textContent = tasks.length;

  const search = document.getElementById("searchInput").value.trim().toLowerCase();
  const filtered = tasks.filter(task => {
    const matchesFilter = activeFilter === "all" ||
      (activeFilter === "Completed" ? task.status === "Completed" : task.status === activeFilter);
    const matchesSearch = `${task.name} ${task.project} ${task.priority}`.toLowerCase().includes(search);
    return matchesFilter && matchesSearch;
  });

  document.getElementById("taskTotalLabel").textContent = `${filtered.length} task${filtered.length === 1 ? "" : "s"}`;
  taskList.innerHTML = filtered.map(task => `
    <div class="task-row ${task.status === "Completed" ? "done" : ""}">
      <button class="task-check ${task.status === "Completed" ? "checked" : ""}" data-action="toggle" data-id="${task.id}" aria-label="Toggle task">${task.status === "Completed" ? "✓" : ""}</button>
      <div class="task-copy">
        <div class="task-name">${escapeHTML(task.name)}</div>
        <div class="task-meta">${escapeHTML(task.project)}</div>
      </div>
      <span class="priority ${task.priority}">${task.priority}</span>
      <div class="row-actions">
        <button data-action="edit" data-id="${task.id}" aria-label="Edit task">Edit</button>
        <button data-action="delete" data-id="${task.id}" aria-label="Delete task">×</button>
      </div>
    </div>`).join("");

  document.getElementById("emptyState").hidden = filtered.length !== 0;
}



function saveNotes() {
  localStorage.setItem("nexaboard-notes", JSON.stringify(notes));
  renderNotes();
}

function renderNotes() {
  const query = document.getElementById("noteSearch").value.trim().toLowerCase();
  const filtered = notes.filter(note => `${note.title} ${note.body}`.toLowerCase().includes(query));
  document.getElementById("noteCount").textContent = `${filtered.length} note${filtered.length === 1 ? "" : "s"}`;
  document.getElementById("notesGrid").innerHTML = filtered.map(note => `
    <article class="note-card">
      <h3>${escapeHTML(note.title)}</h3>
      <p>${escapeHTML(note.body)}</p>
      <footer>
        <small>Updated ${new Date(note.updatedAt).toLocaleDateString()}</small>
        <div class="note-actions">
          <button data-note-action="edit" data-id="${note.id}">Edit</button>
          <button data-note-action="delete" data-id="${note.id}" aria-label="Delete note">Delete</button>
        </div>
      </footer>
    </article>`).join("");
  document.getElementById("notesEmpty").hidden = filtered.length !== 0;
}

function openNoteModal(note = null) {
  editingNoteId = note ? note.id : null;
  document.getElementById("noteModalTitle").textContent = note ? "Edit note" : "Create a note";
  document.getElementById("noteTitle").value = note ? note.title : "";
  document.getElementById("noteBody").value = note ? note.body : "";
  noteModal.hidden = false;
  document.getElementById("noteTitle").focus();
}

function closeNoteModal() {
  noteModal.hidden = true;
  noteForm.reset();
  editingNoteId = null;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function openModal(task = null) {
  editingId = task ? task.id : null;
  document.getElementById("modalTitle").textContent = task ? "Edit task" : "Create a task";
  document.getElementById("taskName").value = task ? task.name : "";
  document.getElementById("taskProject").value = task ? task.project : "Website redesign";
  document.getElementById("taskPriority").value = task ? task.priority : "Medium";
  document.getElementById("taskStatus").value = task ? task.status : "In progress";
  modal.hidden = false;
  document.getElementById("taskName").focus();
}

function closeModal() {
  modal.hidden = true;
  form.reset();
  editingId = null;
}

document.getElementById("newTaskBtn").addEventListener("click", () => openModal());
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("taskName").value.trim();
  if (!name) return;
  const taskData = {
    name,
    project: document.getElementById("taskProject").value,
    priority: document.getElementById("taskPriority").value,
    status: document.getElementById("taskStatus").value
  };
  if (editingId !== null) {
    tasks = tasks.map(task => task.id === editingId ? { ...task, ...taskData } : task);
    showToast("Task updated successfully");
  } else {
    tasks.unshift({ id: Date.now(), ...taskData });
    showToast("New task created");
  }
  closeModal();
  saveTasks();
});

taskList.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  if (action === "toggle") {
    task.status = task.status === "Completed" ? "In progress" : "Completed";
    showToast(task.status === "Completed" ? "Nice work — task completed!" : "Task moved to in progress");
    saveTasks();
  } else if (action === "edit") {
    openModal(task);
  } else if (action === "delete") {
    tasks = tasks.filter(item => item.id !== id);
    showToast("Task deleted");
    saveTasks();
  }
});

document.getElementById("filterTabs").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-tab").forEach(tab => tab.classList.toggle("selected", tab === button));
  render();
});

document.getElementById("searchInput").addEventListener("input", render);
document.getElementById("viewAllBtn").addEventListener("click", () => {
  activeFilter = "all";
  document.querySelectorAll(".filter-tab").forEach(tab => tab.classList.toggle("selected", tab.dataset.filter === "all"));
  document.getElementById("searchInput").value = "";
  render();
});
document.getElementById("notificationBtn").addEventListener("click", () => showToast("You're all caught up!"));
document.getElementById("learnMoreBtn").addEventListener("click", () => showToast("Welcome to your NexaBoard workspace."));
document.getElementById("addProjectBtn").addEventListener("click", () => showToast("Project creation can be added in the next version."));
document.getElementById("activityBtn").addEventListener("click", () => showToast("You're viewing the latest workspace activity."));
document.getElementById("mobileMenu").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));

async function checkServer() {
  const status = document.getElementById("serverStatus");
  try {
    const response = await fetch("/api/health");
    if (!response.ok) throw new Error("Health check failed");
    const data = await response.json();
    status.textContent = `API ${data.status}`;
  } catch {
    status.textContent = "API unavailable";
  }
}

render();
checkServer();


document.getElementById("newNoteBtn").addEventListener("click", () => openNoteModal());
document.getElementById("closeNoteModal").addEventListener("click", closeNoteModal);
document.getElementById("cancelNoteModal").addEventListener("click", closeNoteModal);
noteModal.addEventListener("click", event => { if (event.target === noteModal) closeNoteModal(); });
document.getElementById("noteSearch").addEventListener("input", renderNotes);

noteForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("noteTitle").value.trim();
  const body = document.getElementById("noteBody").value.trim();
  if (!title || !body) return;
  if (editingNoteId !== null) {
    notes = notes.map(note => note.id === editingNoteId
      ? { ...note, title, body, updatedAt: new Date().toISOString() } : note);
    showToast("Note updated successfully");
  } else {
    notes.unshift({ id: Date.now(), title, body, updatedAt: new Date().toISOString() });
    showToast("Note saved successfully");
  }
  closeNoteModal();
  saveNotes();
});

document.getElementById("notesGrid").addEventListener("click", event => {
  const button = event.target.closest("button[data-note-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const note = notes.find(item => item.id === id);
  if (!note) return;
  if (button.dataset.noteAction === "edit") {
    openNoteModal(note);
  } else {
    notes = notes.filter(item => item.id !== id);
    saveNotes();
    showToast("Note deleted");
  }
});
