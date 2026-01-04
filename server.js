const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 3000;
const TODOS_FILE = path.join(__dirname, "todos.txt");

app.use(express.json());
app.use(express.static("public"));

function readTodos() {
  if (!fs.existsSync(TODOS_FILE)) return [];
  const data = fs.readFileSync(TODOS_FILE, "utf-8");
  return data ? JSON.parse(data) : [];
}

function writeTodos(todos) {
  fs.writeFileSync(TODOS_FILE, JSON.stringify(todos, null, 2));
}

/* GET /todos */
app.get("/todos", (req, res) => {
  const todos = readTodos();
  res.json(todos);
});

/* POST /todos */
app.post("/todos", (req, res) => {
  const { title, description } = req.body;

  const newTodo = {
    id: crypto.randomUUID(),
    title,
    description,
    completed: false,
  };

  const todos = readTodos();
  todos.push(newTodo);
  writeTodos(todos);

  res.json(newTodo);
});

/* PATCH /todos/:todoID */
app.patch("/todos/:todoID", (req, res) => {
  const { todoID } = req.params;
  const todos = readTodos();

  const todo = todos.find((t) => t.id === todoID);
  if (!todo) {
    return res.status(404).json({ message: "Todo not found" });
  }

  todo.completed = !todo.completed;
  writeTodos(todos);

  res.json(todo);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
