import { format } from "date-fns";

import {
  Project,
  Todo,
} from "./models/index.js";

import {
  TODO_PRIORITY,
} from "./constants.js";

import {
  loadData,
  saveData,
} from "./storage/index.js";

import "./styles.css";

const app = document.querySelector("#app");

if (!app) {
  throw new Error("The application root element was not found.");
}

const applicationState = loadData();

// Every successful mutation now triggers saveData().
applicationState.subscribe(saveData);

// This also stores the initial Inbox and replaces corrupted data
// with the clean state returned by loadData().
saveData(applicationState);

// Temporary Step 6 persistence verification
const persistenceProjectName = "Persistence Check";

let persistenceProject =
  applicationState.projects.find(
    (project) => project.name === persistenceProjectName,
  );

if (!persistenceProject) {
  persistenceProject = applicationState.createProject({
    name: persistenceProjectName,
    description:
      "Temporary project used to verify localStorage.",
  });
}

const persistenceTodoTitle =
  "Confirm data survives a browser refresh";

let persistenceTodo =
  applicationState.todos.find(
    (todo) =>
      todo.title === persistenceTodoTitle &&
      todo.projectId === persistenceProject.id,
  );

if (!persistenceTodo) {
  persistenceTodo = applicationState.createTodo({
    title: persistenceTodoTitle,
    description:
      "Refresh the browser and confirm the ID remains unchanged.",
    dueDate: "2026-08-24",
    priority: TODO_PRIORITY.HIGH,
    projectId: persistenceProject.id,
  });
}

const instancesRestored =
  persistenceProject instanceof Project &&
  persistenceTodo instanceof Todo;

const persistenceCheckPassed =
  instancesRestored &&
  applicationState.projects.length >= 2 &&
  applicationState.todos.length >= 1;

console.log(
  "Loaded application state:",
  applicationState.toJSON(),
);

console.log(
  "Class instances restored:",
  instancesRestored,
);

console.log(
  "Persistence project ID:",
  persistenceProject.id,
);

const today = new Date();

app.innerHTML = `
  <section class="foundation-screen" aria-labelledby="app-title">
    <p class="foundation-screen__eyebrow">
      Storage architecture
    </p>

    <h1 id="app-title">Solaris Mission Queue</h1>

    <p class="foundation-screen__message">
      Local persistence verification:
      <strong>
        ${persistenceCheckPassed ? "passed" : "failed"}
      </strong>
    </p>

    <p class="foundation-screen__message">
      ${applicationState.projects.length} projects ·
      ${applicationState.todos.length} mission
    </p>

    <p class="foundation-screen__message">
      Refresh-check ID:
      <code>${persistenceProject.id}</code>
    </p>

    <time datetime="${format(today, "yyyy-MM-dd")}">
      ${format(today, "MMMM d, yyyy")}
    </time>
  </section>
`;