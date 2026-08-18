import {
  loadData,
  saveData,
} from "./storage/index.js";

import {
  renderAppShell,
} from "./ui/index.js";

import "./styles.css";

const app = document.querySelector("#app");

if (!app) {
  throw new Error(
    "The application root element was not found.",
  );
}

const applicationState = loadData();

applicationState.subscribe(saveData);
saveData(applicationState);

renderAppShell(
  app,
  applicationState,
);