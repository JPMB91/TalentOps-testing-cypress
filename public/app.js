const API = "http://localhost:3000/todos";

const listEl = document.getElementById("todo-list");
const form = document.getElementById("new-todo-form");
const input = document.getElementById("new-todo");
let todos = [];
let currentFilter = "all";

async function fetchTodos() {
  const res = await fetch(API);
  todos = await res.json();
  render();
}

function render() {
  listEl.innerHTML = "";
  const visible = todos.filter((t) => {
    if (currentFilter === "active") return !t.completed;
    if (currentFilter === "completed") return t.completed;
    return true;
  });

  visible.forEach((t) => {
    const li = document.createElement("li");
    li.setAttribute("data-id", t.id);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = t.completed;
    checkbox.setAttribute("data-cy", `todo-checkbox-${t.id}`);
    checkbox.addEventListener("change", () => toggleCompleted(t.id));

    const span = document.createElement("span");
    span.className = "todo-title" + (t.completed ? " completed" : "");
    span.textContent = t.title;
    span.setAttribute("data-cy", `todo-title-${t.id}`);

    const del = document.createElement("button");
    del.textContent = "Eliminar";
    del.className = "delete-btn";
    del.setAttribute("data-cy", `todo-delete-${t.id}`);
    del.addEventListener("click", () => deleteTodo(t.id));

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(del);
    listEl.appendChild(li);
  });
}

async function addTodo(title) {
  let error = {}
  if(!title) {
    error
  }
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, completed: false }),
  });
  const newTodo = await res.json();
  todos.push(newTodo);
  render();
}

async function toggleCompleted(id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;

  const res = await fetch(`${API}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      completed: !todo.completed,
    }),
  });

  const updated = await res.json();
  Object.assign(todo, updated);
  render();
}

async function deleteTodo(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  todos = todos.filter((t) => t.id !== id);
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = "";
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

fetchTodos();