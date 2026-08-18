import { format } from "date-fns";

import emblemGold from "../assets/branding/mission-queue-emblem-gold.png";

import todayIcon from "../assets/icons/navigation/today-sun-light.png";
import upcomingIcon from "../assets/icons/navigation/upcoming-calendar-light.png";
import allMissionsIcon from "../assets/icons/navigation/all-missions-list-light.png";
import completedIcon from "../assets/icons/navigation/completed-circle-light.png";
import inboxIcon from "../assets/icons/navigation/inbox-light.png";
import projectsIcon from "../assets/icons/navigation/projects-folder-light.png";
import newProjectIcon from "../assets/icons/navigation/new-project-circle-light.png";
import collapseIcon from "../assets/icons/navigation/collapse-chevron-left-light.png";
import menuIcon from "../assets/icons/navigation/menu-light.png";
import searchIcon from "../assets/icons/navigation/search-light.png";
import filterIcon from "../assets/icons/navigation/filter-light.png";
import plusIcon from "../assets/icons/navigation/plus-light.png";
import chevronDownLightIcon from "../assets/icons/navigation/chevron-down-light.png";
import overdueIcon from "../assets/icons/navigation/overdue-alert-coral.png";

import editIcon from "../assets/icons/actions/edit-pencil-dark.png";
import deleteIcon from "../assets/icons/actions/delete-trash-dark.png";
import closeIcon from "../assets/icons/actions/close-dark.png";
import calendarIcon from "../assets/icons/actions/calendar-dark.png";

import highPriorityIcon from "../assets/icons/priorities/priority-high-coral.png";
import mediumPriorityIcon from "../assets/icons/priorities/priority-medium-amber.png";
import lowPriorityIcon from "../assets/icons/priorities/priority-low-sage.png";

import {
    previewProjects,
    previewTasks,
    previewViews,
} from "./previewData.js";

const navigationItems = [
    {
        id: "today",
        label: "Today",
        icon: todayIcon,
    },
    {
        id: "upcoming",
        label: "Upcoming",
        icon: upcomingIcon,
    },
    {
        id: "all",
        label: "All Missions",
        icon: allMissionsIcon,
    },
    {
        id: "completed",
        label: "Completed",
        icon: completedIcon,
    },
];

const priorityIcons = {
    high: highPriorityIcon,
    medium: mediumPriorityIcon,
    low: lowPriorityIcon,
};

function getGreeting() {
    const currentHour = new Date().getHours();

    if (currentHour < 12) {
        return "Good morning";
    }

    if (currentHour < 18) {
        return "Good afternoon";
    }

    return "Good evening";
}

function formatStatus(status) {
    if (status === "in-progress") {
        return "In progress";
    }

    if (status === "completed") {
        return "Completed";
    }

    return "To do";
}

function createNavigationMarkup() {
    return navigationItems
        .map(
            (item) => `
        <button
          class="sidebar-navigation__item"
          type="button"
          data-navigation-kind="view"
          data-navigation-id="${item.id}"
          aria-current="${item.id === "today" ? "page" : "false"}"
          title="${item.label}"
        >
          <img src="${item.icon}" alt="" aria-hidden="true">

          <span class="sidebar-navigation__label">
            ${item.label}
          </span>
        </button>
      `,
        )
        .join("");
}

function createProjectMarkup() {
    return previewProjects
        .map(
            (project) => `
        <button
          class="project-navigation__item"
          type="button"
          data-navigation-kind="project"
          data-navigation-id="${project.id}"
          title="${project.name}"
        >
          <span
            class="project-navigation__marker"
            aria-hidden="true"
          ></span>

          <span class="project-navigation__label">
            ${project.name}
          </span>
        </button>
      `,
        )
        .join("");
}

function createSidebarMarkup() {
    return `
    <aside class="sidebar" aria-label="Primary navigation">
      <div class="sidebar__brand">
        <img
          class="sidebar__emblem"
          src="${emblemGold}"
          alt=""
          aria-hidden="true"
        >

        <div class="sidebar__brand-copy">
          <span class="sidebar__brand-name">Solaris</span>
          <span class="sidebar__brand-product">
            Mission Queue
          </span>
        </div>

        <button
          class="sidebar__mobile-close"
          type="button"
          aria-label="Close navigation"
        >
          <img src="${closeIcon}" alt="" aria-hidden="true">
        </button>
      </div>

      <nav class="sidebar-navigation" aria-label="Smart views">
        <p class="sidebar__section-label">Smart views</p>

        ${createNavigationMarkup()}
      </nav>

      <section
        class="project-navigation"
        aria-labelledby="projects-title"
      >
        <div class="project-navigation__heading">
          <div class="project-navigation__title">
            <img src="${projectsIcon}" alt="" aria-hidden="true">

            <span id="projects-title">Projects</span>
          </div>

          <button
            class="project-navigation__add"
            type="button"
            aria-label="Create a new project"
            title="New Project"
          >
            <img src="${newProjectIcon}" alt="" aria-hidden="true">
          </button>
        </div>

        <button
          class="project-navigation__item project-navigation__inbox"
          type="button"
          data-navigation-kind="project"
          data-navigation-id="inbox"
          title="Inbox"
        >
          <img src="${inboxIcon}" alt="" aria-hidden="true">

          <span class="project-navigation__label">
            Inbox
          </span>
        </button>

        <div class="project-navigation__list">
          ${createProjectMarkup()}
        </div>
      </section>

      <div class="sidebar__footer">
        <span class="sidebar__storage-light" aria-hidden="true"></span>

        <span class="sidebar__footer-copy">
          Stored locally
        </span>
      </div>

      <button
        class="sidebar__collapse"
        type="button"
        aria-label="Collapse sidebar"
        aria-expanded="true"
        title="Collapse sidebar"
      >
        <img src="${collapseIcon}" alt="" aria-hidden="true">

        <span>Collapse sidebar</span>
      </button>
    </aside>
  `;
}

function createTaskRow(task) {
    const completed = task.status === "completed";
    const overdue = task.dueDate.startsWith("Overdue");

    return `
    <article
      class="task-row${completed ? " task-row--completed" : ""}"
    >
      <button
        class="task-row__checkbox"
        type="button"
        aria-label="${completed
            ? `Mark ${task.title} as incomplete`
            : `Mark ${task.title} as completed`
        }"
        aria-pressed="${completed}"
      >
        <span aria-hidden="true"></span>
      </button>

      <div class="task-row__content">
        <h3 class="task-row__title">${task.title}</h3>

        <div class="task-row__metadata">
          <span
            class="task-row__due-date${overdue ? " task-row__due-date--overdue" : ""
        }"
          >
            <img src="${calendarIcon}" alt="" aria-hidden="true">
            ${task.dueDate}
          </span>

          <span class="task-row__project">
            ${task.projectName}
          </span>

          <span
            class="task-row__status"
            data-status="${task.status}"
          >
            ${formatStatus(task.status)}
          </span>
        </div>
      </div>

      <div class="task-row__side">
        <span class="task-row__priority">
          <img
            src="${priorityIcons[task.priority]}"
            alt=""
            aria-hidden="true"
          >

          ${task.priority}
        </span>

        <div class="task-row__actions">
          <button
            type="button"
            aria-label="Edit ${task.title}"
            title="Edit mission"
          >
            <img src="${editIcon}" alt="" aria-hidden="true">
          </button>

          <button
            type="button"
            aria-label="Delete ${task.title}"
            title="Delete mission"
          >
            <img src="${deleteIcon}" alt="" aria-hidden="true">
          </button>
        </div>
      </div>
    </article>
  `;
}

function getTasksByIds(taskIds) {
    return taskIds
        .map((taskId) =>
            previewTasks.find((task) => task.id === taskId),
        )
        .filter(Boolean);
}

function createTaskGroup(group) {
    const tasks = group.tasks ?? getTasksByIds(group.taskIds);

    return `
    <section class="mission-group">
      <header class="mission-group__header">
        <div class="mission-group__title">
          ${group.id === "overdue"
            ? `<img src="${overdueIcon}" alt="" aria-hidden="true">`
            : ""
        }

          <h2>${group.title}</h2>
        </div>

        <span>
          ${tasks.length}
          ${tasks.length === 1 ? "mission" : "missions"}
        </span>
      </header>

      <div class="mission-group__list">
        ${tasks.map(createTaskRow).join("")}
      </div>
    </section>
  `;
}

function getProjectScreen(projectId) {
    if (projectId === "inbox") {
        return {
            eyebrow: "Permanent project",
            title: "Inbox",
            description:
                "Missions that have not yet been assigned to a custom project.",
            groups: [
                {
                    id: "inbox-missions",
                    title: "Inbox Missions",
                    tasks: [],
                },
            ],
        };
    }

    const project = previewProjects.find(
        (currentProject) => currentProject.id === projectId,
    );

    if (!project) {
        return previewViews.today;
    }

    const projectTasks = previewTasks.filter(
        (task) => task.projectId === project.id,
    );

    return {
        eyebrow: "Project workspace",
        title: project.name,
        description: project.description,
        groups: [
            {
                id: "project-missions",
                title: "Project Missions",
                tasks: projectTasks,
            },
        ],
    };
}

function createProgressMarkup(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(
        (task) => task.status === "completed",
    ).length;

    const percentage =
        total === 0
            ? 0
            : Math.round((completed / total) * 100);

    return `
    <section class="progress-card" aria-label="Mission progress">
      <div>
        <p class="progress-card__label">Mission progress</p>

        <p class="progress-card__summary">
          <strong>${completed}</strong> of ${total} completed
        </p>
      </div>

      <div class="progress-card__visual">
        <span>${percentage}%</span>

        <div
          class="progress-card__track"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${percentage}"
        >
          <span style="width: ${percentage}%"></span>
        </div>
      </div>
    </section>
  `;
}

function createWorkspaceMarkup(kind, id) {
    const screen =
        kind === "project"
            ? getProjectScreen(id)
            : previewViews[id] ?? previewViews.today;

    const screenTasks = screen.groups.flatMap((group) => {
        return group.tasks ?? getTasksByIds(group.taskIds);
    });

    const today = new Date();

    return `
    <div class="workspace__inner">
      <header class="workspace-header">
        <div class="workspace-header__introduction">
          <p class="workspace-header__eyebrow">
            ${getGreeting()}, Clebson
          </p>

          <h1>${screen.title}</h1>

          <p class="workspace-header__date">
            ${format(today, "EEEE, MMMM d, yyyy")}
          </p>

          <p class="workspace-header__description">
            ${screen.description}
          </p>
        </div>

        <div class="workspace-header__actions">
          <label class="search-control">
            <span class="sr-only">Search missions</span>

            <img src="${searchIcon}" alt="" aria-hidden="true">

            <input
              type="search"
              placeholder="Search missions"
              aria-label="Search missions"
            >
          </label>

          <button class="filter-button" type="button">
            <img src="${filterIcon}" alt="" aria-hidden="true">
            <span>Filter</span>
            <img
              class="filter-button__chevron"
              src="${chevronDownLightIcon}"
              alt=""
              aria-hidden="true"
            >
          </button>

          <button class="add-mission-button" type="button">
            <img src="${plusIcon}" alt="" aria-hidden="true">
            <span>Add Mission</span>
          </button>
        </div>
      </header>

      ${createProgressMarkup(screenTasks)}

      ${kind === "project"
            ? `
            <div class="project-filters" aria-label="Project filters">
              <button type="button">
                All statuses
                <img
                  src="${chevronDownLightIcon}"
                  alt=""
                  aria-hidden="true"
                >
              </button>

              <button type="button">
                All priorities
                <img
                  src="${chevronDownLightIcon}"
                  alt=""
                  aria-hidden="true"
                >
              </button>
            </div>
          `
            : ""
        }

      <div class="mission-groups">
        ${screen.groups.map(createTaskGroup).join("")}
      </div>
    </div>
  `;
}

export function renderAppShell(rootElement) {
    rootElement.innerHTML = `
    <div class="app-shell">
      ${createSidebarMarkup()}

      <div class="sidebar-backdrop" aria-hidden="true"></div>

      <header class="mobile-header">
        <button
          class="mobile-header__menu"
          type="button"
          aria-label="Open navigation"
          aria-expanded="false"
        >
          <img src="${menuIcon}" alt="" aria-hidden="true">
        </button>

        <div class="mobile-header__brand">
          <img src="${emblemGold}" alt="" aria-hidden="true">

          <span>Mission Queue</span>
        </div>

        <button
          class="mobile-header__add"
          type="button"
          aria-label="Add mission"
        >
          <img src="${plusIcon}" alt="" aria-hidden="true">
        </button>
      </header>

      <main class="workspace" id="main-workspace">
        ${createWorkspaceMarkup("view", "today")}
      </main>
    </div>
  `;

    const appShell = rootElement.querySelector(".app-shell");
    const workspace = rootElement.querySelector(".workspace");
    const sidebar = rootElement.querySelector(".sidebar");
    const backdrop = rootElement.querySelector(
        ".sidebar-backdrop",
    );

    const collapseButton = rootElement.querySelector(
        ".sidebar__collapse",
    );

    const mobileMenuButton = rootElement.querySelector(
        ".mobile-header__menu",
    );

    const mobileCloseButton = rootElement.querySelector(
        ".sidebar__mobile-close",
    );

    function closeMobileSidebar() {
        appShell.classList.remove("sidebar-is-open");
        mobileMenuButton.setAttribute("aria-expanded", "false");
    }

    function openMobileSidebar() {
        appShell.classList.add("sidebar-is-open");
        mobileMenuButton.setAttribute("aria-expanded", "true");
    }

    function changeScreen(navigationButton) {
        const kind = navigationButton.dataset.navigationKind;
        const id = navigationButton.dataset.navigationId;

        rootElement
            .querySelectorAll("[data-navigation-kind]")
            .forEach((button) => {
                button.removeAttribute("aria-current");
            });

        navigationButton.setAttribute("aria-current", "page");

        workspace.innerHTML = createWorkspaceMarkup(kind, id);
        workspace.scrollTo({
            top: 0,
            behavior: "smooth",
        });

        closeMobileSidebar();
    }

    sidebar.addEventListener("click", (event) => {
        const navigationButton = event.target.closest(
            "[data-navigation-kind]",
        );

        if (navigationButton) {
            changeScreen(navigationButton);
        }
    });

    collapseButton.addEventListener("click", () => {
        const isCollapsed = appShell.classList.toggle(
            "sidebar-is-collapsed",
        );

        collapseButton.setAttribute(
            "aria-expanded",
            String(!isCollapsed),
        );

        collapseButton.setAttribute(
            "aria-label",
            isCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar",
        );
    });

    mobileMenuButton.addEventListener(
        "click",
        openMobileSidebar,
    );

    mobileCloseButton.addEventListener(
        "click",
        closeMobileSidebar,
    );

    backdrop.addEventListener(
        "click",
        closeMobileSidebar,
    );

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMobileSidebar();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 980) {
            closeMobileSidebar();
        }
    });
}