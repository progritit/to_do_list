import { format } from "date-fns";
import "./styles.css";

const app = document.querySelector("#app");

if (!app) {
    throw new Error("The application root element was not found.");
}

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