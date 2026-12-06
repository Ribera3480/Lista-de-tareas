const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const taskCounter = document.getElementById("task-counter");
const clearCompletedBtn = document.getElementById("clear-completed");
const tabButtons = document.querySelectorAll(".tab-btn");

let currentFilter = "all";
let editingId = null;

const defaultTasks = [
  { id: 1, text: "Matemática", completed: false },
  { id: 2, text: "Lenguaje", completed: false },
  { id: 3, text: "Aseo general", completed: true }
];

let tasks = JSON.parse(localStorage.getItem("tasks_v1")) || defaultTasks;

function saveTasks() {
  localStorage.setItem("tasks_v1", JSON.stringify(tasks));
}

function getFilteredTasks() {
  const filters = {
    all: () => tasks,
    pending: () => tasks.filter((task) => !task.completed),
    completed: () => tasks.filter((task) => task.completed)
  };
  return (filters[currentFilter] || filters.all)();
}

function updateCounter() {
  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  const pendingLabel = pendingCount === 1 ? "tarea pendiente" : "tareas pendientes";
  const completedLabel = completedCount === 1 ? "completada" : "completadas";

  taskCounter.textContent = `${pendingCount} ${pendingLabel} / ${completedCount} ${completedLabel}`;
}

function renderTasks() {
  todoList.innerHTML = "";
  const visibleTasks = getFilteredTasks();

  if (visibleTasks.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    emptyItem.textContent = "No hay tareas en esta vista.";
    todoList.appendChild(emptyItem);
    updateCounter();
    return;
  }

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `todo-item ${task.completed ? "completed" : ""}`;

    const leftDiv = document.createElement("div");
    leftDiv.className = "todo-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Marcar ${task.text}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    leftDiv.appendChild(checkbox);

    if (editingId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = task.text;

      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          saveEdit(task.id, editInput.value);
        } else if (e.key === "Escape") {
          editingId = null;
          renderTasks();
        }
      });

      leftDiv.appendChild(editInput);
      setTimeout(() => editInput.focus(), 0);
    } else {
      const span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = task.text;
      span.addEventListener("click", () => toggleTask(task.id));
      leftDiv.appendChild(span);
    }

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "todo-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-action btn-edit";
    editBtn.innerHTML = editingId === task.id
      ? `<span>Guardar</span>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg><span>Editar</span>`;

    editBtn.addEventListener("click", () => {
      if (editingId === task.id) {
        const inputEl = li.querySelector(".edit-input");
        saveEdit(task.id, inputEl.value);
      } else {
        editingId = task.id;
        renderTasks();
      }
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-action btn-delete";
    deleteBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg><span>Eliminar</span>`;
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(leftDiv);
    li.appendChild(actionsDiv);
    todoList.appendChild(li);
  });

  updateCounter();
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return;
  }

  const newTask = {
    id: Date.now(),
    text: trimmed,
    completed: false
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function saveEdit(id, newText) {
  const trimmed = newText.trim();
  if (trimmed) {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, text: trimmed } : task
    );
    saveTasks();
  }
  editingId = null;
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  if (editingId === id) {
    editingId = null;
  }
  saveTasks();
  renderTasks();
}

todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(todoInput.value);
  todoInput.value = "";
  todoInput.focus();
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

function updateBackground() {
  document.body.classList.remove("filtro-todas", "filtro-pendientes", "filtro-completadas");
  if (currentFilter === "pending") {
    document.body.classList.add("filtro-pendientes");
  } else if (currentFilter === "completed") {
    document.body.classList.add("filtro-completadas");
  } else {
    document.body.classList.add("filtro-todas");
  }
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    editingId = null;
    updateBackground();
    renderTasks();
  });
});

updateBackground();
renderTasks();