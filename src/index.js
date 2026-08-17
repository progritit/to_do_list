import { format } from "date-fns";

import {
  INBOX_PROJECT_ID,
  TODO_PRIORITY,
  TODO_STATUS,
} from "./constants.js";

import { ApplicationState } from "./state/index.js";

import "./styles.css";

const app = document.querySelector("#app");

if (!app) {
  throw new Error("The application root element was not found.");
}

// Temporary Step 5 state verification
const stateCheck = new ApplicationState();

const projectCheck = stateCheck.createProject({
  name: "Portfolio",
  description: "Improve and expand the developer portfolio.",
});

stateCheck.renameProject(
  projectCheck.id,
  "Portfolio Evolution",
);

const todoCheck = stateCheck.createTodo({
  title: "Build the application state",
  description: "Implement project and todo CRUD operations.",
  dueDate: "2026-08-22",
  priority: TODO_PRIORITY.HIGH,
  projectId: projectCheck.id,
});

stateCheck.updateTodo(todoCheck.id, {
  notes: "The state module must remain independent from the DOM.",
});

stateCheck.setTodoStatus(
  todoCheck.id,
  TODO_STATUS.IN_PROGRESS,
);

const deletionCheck = stateCheck.deleteProject(
  projectCheck.id,
);

const checkedTodo = stateCheck.getTodoById(todoCheck.id);

const stateCheckPassed =
  stateCheck.getProjectById(INBOX_PROJECT_ID) !== null &&
  stateCheck.projects.length === 1 &&
  stateCheck.todos.length === 1 &&
  checkedTodo.projectId === INBOX_PROJECT_ID &&
  checkedTodo.status === TODO_STATUS.IN_PROGRESS &&
  deletionCheck.movedTodoCount === 1;

console.log("Application state check:", stateCheck.toJSON());
console.log("Deleted project check:", deletionCheck);
console.log("State verification passed:", stateCheckPassed);

const today = new Date();

app.innerHTML = `
  <section class="foundation-screen" aria-labelledby="app-title">
    <p class="foundation-screen__eyebrow">
      State architecture
    </p>

    <h1 id="app-title">Solaris Mission Queue</h1>

    <p class="foundation-screen__message">
      Application state verification:
      <strong>${stateCheckPassed ? "passed" : "failed"}</strong>
    </p>

    <time datetime="${format(today, "yyyy-MM-dd")}">
      ${format(today, "MMMM d, yyyy")}
    </time>
  </section>
`;