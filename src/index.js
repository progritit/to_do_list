import { format } from "date-fns";

import { Project, Todo } from "./models/index.js";
import { TODO_PRIORITY, TODO_STATUS } from "./constants.js";

import "./styles.css";

const app = document.querySelector("#app");

if (!app) {
  throw new Error("The application root element was not found.");
}

// Temporary Step 4 model verification
console.log("Starting model verification...");

const projectCheck = new Project({
  name: "Portfolio Evolution",
  description: "Improve and expand the developer portfolio.",
});

const todoCheck = new Todo({
  title: "Create the application data models",
  description: "Define Todo and Project classes.",
  dueDate: "2026-08-20",
  priority: TODO_PRIORITY.HIGH,
  status: TODO_STATUS.IN_PROGRESS,
  projectId: projectCheck.id,
});

todoCheck.toggleCompleted();

console.log("Project model check:", projectCheck);
console.log("Todo model check:", todoCheck);

const today = new Date();

app.innerHTML = `
  <section class="foundation-screen" aria-labelledby="app-title">
    <p class="foundation-screen__eyebrow">
      Foundation online
    </p>

    <h1 id="app-title">Solaris Mission Queue</h1>

    <p class="foundation-screen__message">
      The mission-management system is ready for construction.
    </p>

    <time datetime="${format(today, "yyyy-MM-dd")}">
      ${format(today, "MMMM d, yyyy")}
    </time>
  </section>
`;