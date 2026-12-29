const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const taskDue = document.getElementById("taskDue");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const summaryText = document.getElementById("summaryText");
const progressBar = document.getElementById("progressBar");
const clearCompletedBtn = document.getElementById("clearCompleted");

let tasks = JSON.parse(localStorage.getItem("smart_tasks") || "null") || [
  { id: 1, title: "Review project requirements", priority: "high", due: "", done: true },
  { id: 2, title: "Push code updates to GitHub", priority: "medium", due: "", done: false },
  { id: 3, title: "Test deployed live links", priority: "low", due: "", done: false },
];

let filter = "all";
let search = "";

function save() {
  localStorage.setItem("smart_tasks", JSON.stringify(tasks));
}

function updateSummary() {
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  summaryText.textContent = `${doneCount} of ${total} completed`;
  progressBar.style.width = total === 0 ? "0%" : `${Math.round((doneCount / total) * 100)}%`;
}

function render() {
  updateSummary();
  const visible = tasks.filter((t) => {
    const matchFilter = filter === "all" || (filter === "active" ? !t.done : t.done);
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  taskList.innerHTML = "";
  emptyState.classList.toggle("hidden", visible.length > 0);

  visible.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item${task.done ? " done" : ""}`;

    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "task-check";
    check.checked = task.done;
    check.addEventListener("change", () => {
      task.done = check.checked;
      save();
      render();
    });

    const content = document.createElement("div");
    content.className = "task-content";

    const text = document.createElement("div");
    text.className = "task-text";
    text.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";
    meta.innerHTML = `<span class="badge badge-${task.priority}">${task.priority}</span>` +
      (task.due ? `<span class="due">Due: ${task.due}</span>` : "");

    content.append(text, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-btn edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => {
      const next = prompt("Edit task title:", task.title);
      if (next && next.trim()) {
        task.title = next.trim();
        save();
        render();
      }
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "icon-btn del";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      save();
      render();
    });

    actions.append(editBtn, delBtn);
    li.append(check, content, actions);
    taskList.appendChild(li);
  });
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) return;
  tasks.unshift({
    id: Date.now(),
    title,
    priority: taskPriority.value,
    due: taskDue.value,
    done: false,
  });
  taskTitle.value = "";
  taskDue.value = "";
  save();
  render();
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  });
});

searchInput.addEventListener("input", (e) => {
  search = e.target.value;
  render();
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  save();
  render();
});

render();
