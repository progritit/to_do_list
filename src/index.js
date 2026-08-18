import {
  loadData,
  saveData,
} from "./storage/index.js";

import {
  renderAppShell,
} from "./ui/index.js";

import {
  seedDevelopmentData,
} from "./dev/seedDevelopmentData.js";

import "./styles.css";

const app = document.querySelector("#app");

if (!app) {
  throw new Error(
    "The application root element was not found.",
  );
}

const applicationState = loadData();

applicationState.subscribe(saveData);

if (process.env.NODE_ENV !== "production") {
  seedDevelopmentData(applicationState);
}

saveData(applicationState);

renderAppShell(
  app,
  applicationState,
);