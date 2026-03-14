
const STORAGE_KEY = 'recreated_todo_tasks_v1';

// Load tasks from localStorage
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

let tasks = loadTasks();
let filter = "all";

const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const todoList = $("#todoList");
const taskInput = $("#taskInput");
const addBtn = $("#addBtn");
const clearAllBtn = $("#clearAll");
const emptyState = $("#emptyState");
const taskCountEl = $("#taskCount");
const statusText = $("#statusText");

function render() {
  const visible = tasks.filter(t =>
    filter === "all" ? true :
    filter === "active" ? !t.completed :
    t.completed
  );

  emptyState.hidden = tasks.length > 0;
  statusText.textContent = `${visible.length} tasks`;
  taskCountEl.textContent = tasks.length;

  todoList.innerHTML = "";

  if (visible.length === 0 && tasks.length > 0) {
    const msg = document.createElement("div");
    msg.className = "empty";
    msg.textContent = filter === "active" ? "No active tasks" : "No completed tasks";
    todoList.appendChild(msg);
    return;
  }

  visible.forEach(t => {
    const li = document.createElement("li");
    li.className = "todo" + (t.completed ? " completed" : "");
    li.dataset.id = t.id;

    const chk = document.createElement("button");
    chk.className = "check";
    chk.textContent = t.completed ? "✓" : "";
    chk.onclick = () => toggleComplete(t.id);
    li.append(chk);

    const textDiv = document.createElement("div");
    textDiv.className = "task-text" + (t.completed ? " completed" : "");
    textDiv.textContent = t.text;
    textDiv.ondblclick = () => startEdit(t.id, li);
    li.append(textDiv);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const edit = document.createElement("button");
    edit.className = "icon-btn";
    edit.textContent = "✎";
    edit.onclick = () => startEdit(t.id, li);
    actions.append(edit);

    const del = document.createElement("button");
    del.className = "icon-btn";
    del.textContent = "🗑";
    del.onclick = () => removeTask(t.id);
    actions.append(del);

    li.append(actions);
    todoList.append(li);
  });
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  tasks.unshift({ id: uid(), text: trimmed, completed: false });
  saveTasks(tasks);
  render();
}

function toggleComplete(id) {
  tasks = tasks.map(t =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveTasks(tasks);
  render();
}

function removeTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks(tasks);
  render();
}

function startEdit(id, li) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const textDiv = li.querySelector(".task-text");
  const input = document.createElement("input");
  input.className = "edit-input";
  input.value = task.text;

  li.replaceChild(input, textDiv);
  input.focus();

  function commit() {
    const v = input.value.trim();
    if (!v) {
      removeTask(id);
    } else {
      tasks = tasks.map(t => (t.id === id ? { ...t, text: v } : t));
      saveTasks(tasks);
      render();
    }
  }

  input.onkeydown = e => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") render();
  };
  input.onblur = commit;
}

addBtn.onclick = () => {
  addTask(taskInput.value);
  taskInput.value = "";
};

taskInput.onkeydown = e => {
  if (e.key === "Enter") {
    addTask(taskInput.value);
    taskInput.value = "";
  }
};

clearAllBtn.onclick = () => {
  if (confirm("Clear all tasks?")) {
    tasks = [];
    saveTasks(tasks);
    render();
  }
};

$$(".filter-btn").forEach(btn => {
  btn.onclick = () => {
    $$(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  };
});

$("#focusAll").onclick = () => taskInput.focus();

render();
