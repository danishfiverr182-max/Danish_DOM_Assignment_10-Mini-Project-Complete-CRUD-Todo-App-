const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const clearAllBtn = document.getElementById("clearAllBtn");
const errorMsg = document.getElementById("errorMsg");
const emptyState = document.getElementById("emptyState");
const taskCount = document.getElementById("taskCount");
const filterBtns = document.querySelectorAll(".filter-btn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.add("visible");
  setTimeout(() => errorMsg.classList.remove("visible"), 2600);
}

function updateCount() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  taskCount.textContent = `${done} / ${total} done`;
}

function updateEmptyState() {
  const visible = taskList.querySelectorAll("li:not(.hidden)").length;
  emptyState.classList.toggle("visible", visible === 0);
}

function buildTaskElement(task, index) {
  const li = document.createElement("li");
  if (task.completed) li.classList.add("completed");

  const check = document.createElement("div");
  check.className = "task-check";
  const checkIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  checkIcon.setAttribute("viewBox", "0 0 24 24");
  checkIcon.setAttribute("fill", "none");
  checkIcon.setAttribute("stroke", "currentColor");
  checkIcon.setAttribute("stroke-width", "3");
  const polyline = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
  polyline.setAttribute("points", "20 6 9 17 4 12");
  checkIcon.appendChild(polyline);
  check.appendChild(checkIcon);

  const textSpan = document.createElement("span");
  textSpan.className = "task-text";
  textSpan.textContent = task.text;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "btn-edit";
  editBtn.innerHTML = `<svg viewBox="0 0 24 24" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "btn-delete";
  deleteBtn.innerHTML = `<svg viewBox="0 0 24 24" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`;

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  li.appendChild(check);
  li.appendChild(textSpan);
  li.appendChild(actions);

  check.addEventListener("click", (e) => {
    e.stopPropagation();
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
  });

  textSpan.addEventListener("click", () => {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
  });

  editBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    startEditing(li, textSpan, editBtn, index);
  });

  deleteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    li.style.transform = "translateX(30px)";
    li.style.opacity = "0";
    li.style.transition = "transform 0.25s ease, opacity 0.25s ease";
    setTimeout(() => {
      tasks = tasks.filter((_, i) => i !== index);
      saveTasks();
      renderTasks();
    }, 240);
  });

  applyFilter(li, task);
  return li;
}

function startEditing(li, textSpan, editBtn, index) {
  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.className = "task-edit-input";
  editInput.value = tasks[index].text;

  const saveBtn = document.createElement("button");
  saveBtn.className = "btn-save";
  saveBtn.innerHTML = `<svg viewBox="0 0 24 24" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;

  li.replaceChild(editInput, textSpan);
  li.querySelector(".task-actions").replaceChild(saveBtn, editBtn);
  editInput.focus();

  function saveEdit() {
    const newText = editInput.value.trim();
    if (!newText) {
      showError("Task cannot be empty.");
      return;
    }
    tasks[index].text = newText;
    saveTasks();
    renderTasks();
  }

  saveBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    saveEdit();
  });

  editInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveEdit();
    if (e.key === "Escape") renderTasks();
  });
}

function applyFilter(li, task) {
  if (currentFilter === "active" && task.completed) {
    li.classList.add("hidden");
  } else if (currentFilter === "completed" && !task.completed) {
    li.classList.add("hidden");
  }
}

function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = buildTaskElement(task, index);
    taskList.appendChild(li);
  });
  updateCount();
  updateEmptyState();
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    showError("Please enter a task before adding.");
    taskInput.focus();
    return;
  }
  tasks.push({ text, completed: false });
  saveTasks();
  taskInput.value = "";
  renderTasks();
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

clearAllBtn.addEventListener("click", () => {
  if (tasks.length === 0) return;
  const items = taskList.querySelectorAll("li");
  items.forEach((li, i) => {
    li.style.transition = `transform 0.22s ${i * 30}ms ease, opacity 0.22s ${i * 30}ms ease`;
    li.style.transform = "translateX(30px)";
    li.style.opacity = "0";
  });
  const delay = items.length * 30 + 260;
  setTimeout(() => {
    tasks = [];
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks();
  }, delay);
});

filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

renderTasks();