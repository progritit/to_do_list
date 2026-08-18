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

import linkedinIcon from "../assets/icons/social/linkedin-light.png";
import githubIcon from "../assets/icons/social/github-light.png";

import {
  APP_BRAND_NAME,
  APP_NAME,
  APP_PRODUCT_NAME,
  COPYRIGHT_YEAR,
  DEVELOPER_NAME,
  GITHUB_URL,
  LINKEDIN_URL,
} from "../config/appConfig.js";

import {
  DEFAULT_TASK_FILTERS,
  formatTaskDueDate,
  getScreenData,
  getScreenTasks,
  isTaskOverdue,
  normalizeSelection,
} from "./taskSelectors.js";

import {
  createFormController,
} from "./formController.js";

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

const htmlEntities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
};

function escapeHTML(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (character) => htmlEntities[character],
  );
}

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

function formatPriority(priority) {
  if (!priority) {
    return "Low";
  }

  return (
    priority.charAt(0).toUpperCase() +
    priority.slice(1)
  );
}

function createNavigationMarkup(selection) {
  return navigationItems
    .map((item) => {
      const isActive =
        selection.kind === "view" &&
        selection.id === item.id;

      return `
        <button
          class="sidebar-navigation__item"
          type="button"
          data-navigation-kind="view"
          data-navigation-id="${item.id}"
          ${isActive ? 'aria-current="page"' : ""}
          title="${item.label}"
        >
          <img
            src="${item.icon}"
            alt=""
            aria-hidden="true"
          >

          <span class="sidebar-navigation__label">
            ${item.label}
          </span>
        </button>
      `;
    })
    .join("");
}

function createProjectMarkup(
  projects,
  selection,
) {
  return projects
    .map((project) => {
      const isInbox = project.id === "inbox";

      const isActive =
        selection.kind === "project" &&
        selection.id === project.id;

      return `
        <button
          class="project-navigation__item${isInbox
          ? " project-navigation__inbox"
          : ""
        }"
          type="button"
          data-navigation-kind="project"
          data-navigation-id="${escapeHTML(project.id)}"
          ${isActive ? 'aria-current="page"' : ""}
          title="${escapeHTML(project.name)}"
        >
          ${isInbox
          ? `
                <img
                  src="${inboxIcon}"
                  alt=""
                  aria-hidden="true"
                >
              `
          : `
                <span
                  class="project-navigation__marker"
                  aria-hidden="true"
                ></span>
              `
        }

          <span class="project-navigation__label">
            ${escapeHTML(project.name)}
          </span>
        </button>
      `;
    })
    .join("");
}

function createSidebarMarkup(
  projects,
  selection,
  sidebarCollapsed,
) {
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
          <span class="sidebar__brand-name">
            ${APP_BRAND_NAME}
          </span>

          <span class="sidebar__brand-product">
            ${APP_PRODUCT_NAME}
          </span>
        </div>

        <button
          class="sidebar__mobile-close"
          type="button"
          data-shell-action="close-sidebar"
          aria-label="Close navigation"
        >
          <img
            src="${closeIcon}"
            alt=""
            aria-hidden="true"
          >
        </button>
      </div>

      <nav
        class="sidebar-navigation"
        aria-label="Smart views"
      >
        <p class="sidebar__section-label">
          Smart views
        </p>

        ${createNavigationMarkup(selection)}
      </nav>

      <section
        class="project-navigation"
        aria-labelledby="projects-title"
      >
        <div class="project-navigation__heading">
          <div class="project-navigation__title">
            <img
              src="${projectsIcon}"
              alt=""
              aria-hidden="true"
            >

            <span id="projects-title">Projects</span>
          </div>

          <button
            class="project-navigation__add"
            type="button"
            data-ui-action="new-project"
            aria-label="Create a new project"
            title="New Project"
          >
            <img
              src="${newProjectIcon}"
              alt=""
              aria-hidden="true"
            >
          </button>
        </div>

        <div class="project-navigation__list">
          ${createProjectMarkup(
    projects,
    selection,
  )}
        </div>
      </section>

      <div class="sidebar__footer">
        <span
          class="sidebar__storage-light"
          aria-hidden="true"
        ></span>

        <span class="sidebar__footer-copy">
          Stored locally
        </span>
      </div>

      <button
        class="sidebar__collapse"
        type="button"
        data-shell-action="toggle-collapse"
        aria-label="${sidebarCollapsed
      ? "Expand sidebar"
      : "Collapse sidebar"
    }"
        aria-expanded="${!sidebarCollapsed}"
        title="${sidebarCollapsed
      ? "Expand sidebar"
      : "Collapse sidebar"
    }"
      >
        <img
          src="${collapseIcon}"
          alt=""
          aria-hidden="true"
        >

        <span>Collapse sidebar</span>
      </button>
    </aside>
  `;
}

function createTaskRow(
  task,
  projects,
  currentDate,
) {
  const project = projects.find(
    (currentProject) =>
      currentProject.id === task.projectId,
  );

  const projectName =
    project?.name ?? "Unknown project";

  const completed = task.status === "completed";

  const overdue = isTaskOverdue(
    task,
    currentDate,
  );

  const priorityIcon =
    priorityIcons[task.priority] ??
    lowPriorityIcon;

  const taskTitle = escapeHTML(task.title);

  const dueDateLabel = escapeHTML(
    formatTaskDueDate(
      task,
      currentDate,
    ),
  );

  return `
    <article
      class="task-row${completed ? " task-row--completed" : ""
    }${overdue ? " task-row--overdue" : ""}"
      data-task-id="${escapeHTML(task.id)}"
      data-priority="${escapeHTML(task.priority)}"
    >
      <button
        class="task-row__checkbox"
        type="button"
        data-ui-action="toggle-task"
        data-task-id="${escapeHTML(task.id)}"
        aria-label="${completed
      ? `Mark ${taskTitle} as incomplete`
      : `Mark ${taskTitle} as completed`
    }"
        aria-pressed="${completed}"
      >
        <span aria-hidden="true"></span>
      </button>

      <div class="task-row__content">
        <h3 class="task-row__title">
          ${taskTitle}
        </h3>

        <div class="task-row__metadata">
          <span
            class="task-row__due-date${overdue
      ? " task-row__due-date--overdue"
      : ""
    }"
          >
            <img
              src="${calendarIcon}"
              alt=""
              aria-hidden="true"
            >

            ${overdue ? "Overdue &middot; " : ""}
            ${dueDateLabel}
          </span>

          <span class="task-row__project">
            ${escapeHTML(projectName)}
          </span>

          <span
            class="task-row__status"
            data-status="${escapeHTML(task.status)}"
          >
            ${formatStatus(task.status)}
          </span>
        </div>
      </div>

      <div class="task-row__side">
        <span class="task-row__priority">
          <img
            src="${priorityIcon}"
            alt=""
            aria-hidden="true"
          >

          ${formatPriority(task.priority)}
        </span>

        <div class="task-row__actions">
          <button
            type="button"
            data-ui-action="edit-task"
            data-task-id="${escapeHTML(task.id)}"
            aria-label="Edit ${taskTitle}"
            title="Edit mission"
          >
            <img
              src="${editIcon}"
              alt=""
              aria-hidden="true"
            >
          </button>

          <button
            type="button"
            data-ui-action="delete-task"
            data-task-id="${escapeHTML(task.id)}"
            aria-label="Delete ${taskTitle}"
            title="Delete mission"
          >
            <img
              src="${deleteIcon}"
              alt=""
              aria-hidden="true"
            >
          </button>
        </div>
      </div>
    </article>
  `;
}

function createTaskGroup(
  group,
  projects,
  currentDate,
) {
  return `
    <section class="mission-group">
      <header class="mission-group__header">
        <div class="mission-group__title">
          ${group.id === "overdue"
      ? `
                <img
                  src="${overdueIcon}"
                  alt=""
                  aria-hidden="true"
                >
              `
      : ""
    }

          <h2>${escapeHTML(group.title)}</h2>
        </div>

        <span>
          ${group.tasks.length}
          ${group.tasks.length === 1
      ? "mission"
      : "missions"
    }
        </span>
      </header>

      <div class="mission-group__list">
        ${group.tasks
      .map((task) =>
        createTaskRow(
          task,
          projects,
          currentDate,
        ),
      )
      .join("")}
      </div>
    </section>
  `;
}

function createEmptyState(emptyState) {
  return `
    <section class="empty-state">
      <span
        class="empty-state__orbit"
        aria-hidden="true"
      ></span>

      <p class="empty-state__eyebrow">
        Queue awaiting
      </p>

      <h2>${escapeHTML(emptyState.title)}</h2>

      <p>${escapeHTML(emptyState.message)}</p>

      <button
        class="add-mission-button"
        type="button"
        data-ui-action="add-mission"
      >
        <img
          src="${plusIcon}"
          alt=""
          aria-hidden="true"
        >

        <span>Add Mission</span>
      </button>
    </section>
  `;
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
    <section
      class="progress-card"
      aria-label="Mission progress"
    >
      <div>
        <p class="progress-card__label">
          Mission progress
        </p>

        <p class="progress-card__summary">
          <strong>${completed}</strong>
          of ${total} completed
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
          aria-label="${percentage}% completed"
        >
          <span style="width: ${percentage}%"></span>
        </div>
      </div>
    </section>
  `;
}

function createFilterOption(
  value,
  label,
  selectedValue,
) {
  return `
    <option
      value="${value}"
      ${value === selectedValue ? "selected" : ""}
    >
      ${label}
    </option>
  `;
}

function createFilterPanel(
  filters,
  screen,
  filtersOpen,
) {
  if (!filtersOpen) {
    return "";
  }

  const visibleTaskCount = getScreenTasks(screen).length;

  return `
    <section
      class="filter-panel"
      aria-label="Mission filters"
    >
      <div class="filter-panel__heading">
        <div>
          <p class="filter-panel__eyebrow">
            Refine the queue
          </p>

          <h2>Mission Filters</h2>
        </div>

        <button
          class="filter-panel__reset"
          type="button"
          data-shell-action="reset-filters"
        >
          Reset filters
        </button>
      </div>

      <div class="filter-panel__controls">
        <label class="filter-control">
          <span>Status</span>

          <span class="filter-control__select">
            <select
              data-task-filter="status"
              aria-label="Filter missions by status"
            >
              ${createFilterOption(
    "all",
    "All statuses",
    filters.status,
  )}

              ${createFilterOption(
    "todo",
    "To do",
    filters.status,
  )}

              ${createFilterOption(
    "in-progress",
    "In progress",
    filters.status,
  )}

              ${createFilterOption(
    "completed",
    "Completed",
    filters.status,
  )}
            </select>

            <img
              src="${chevronDownLightIcon}"
              alt=""
              aria-hidden="true"
            >
          </span>
        </label>

        <label class="filter-control">
          <span>Priority</span>

          <span class="filter-control__select">
            <select
              data-task-filter="priority"
              aria-label="Filter missions by priority"
            >
              ${createFilterOption(
    "all",
    "All priorities",
    filters.priority,
  )}

              ${createFilterOption(
    "high",
    "High",
    filters.priority,
  )}

              ${createFilterOption(
    "medium",
    "Medium",
    filters.priority,
  )}

              ${createFilterOption(
    "low",
    "Low",
    filters.priority,
  )}
            </select>

            <img
              src="${chevronDownLightIcon}"
              alt=""
              aria-hidden="true"
            >
          </span>
        </label>

        <p class="filter-panel__result" aria-live="polite">
          ${visibleTaskCount}
          ${visibleTaskCount === 1 ? "mission" : "missions"}
          currently shown
        </p>
      </div>
    </section>
  `;
}

function createFooterMarkup() {
  return `
    <footer class="app-footer">
      <div class="app-footer__inner">
        <p class="app-footer__copyright">
          &copy; ${COPYRIGHT_YEAR}
          <span>${DEVELOPER_NAME}</span>
        </p>

        <nav
          class="app-footer__socials"
          aria-label="Developer profiles"
        >
          <a
            href="${LINKEDIN_URL}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Clebson Web Dev on LinkedIn"
            title="LinkedIn"
          >
            <img
              src="${linkedinIcon}"
              alt=""
              aria-hidden="true"
            >
          </a>

          <a
            href="${GITHUB_URL}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Clebson Web Dev on GitHub"
            title="GitHub"
          >
            <img
              src="${githubIcon}"
              alt=""
              aria-hidden="true"
            >
          </a>
        </nav>
      </div>
    </footer>
  `;
}

function createWorkspaceMarkup(
  screen,
  projects,
  currentDate,
  filters,
  filtersOpen,
  searchQuery,
) {
  const screenTasks = getScreenTasks(screen);

  const visibleGroups = screen.groups.filter(
    (group) => group.tasks.length > 0,
  );

  return `
    <div class="workspace__inner">
      <header class="workspace-header">
        <div class="workspace-header__introduction">
          <p class="workspace-header__eyebrow">
            ${getGreeting()}, Clebson
          </p>

          <h1>${escapeHTML(screen.title)}</h1>

          <p class="workspace-header__date">
            ${format(
    currentDate,
    "EEEE, MMMM d, yyyy",
  )}
          </p>

          <p class="workspace-header__description">
            ${escapeHTML(screen.description)}
          </p>

          ${screen.project &&
      screen.project.id !== "inbox"
      ? `
         <div class="project-management">
            <button
              class="project-management__edit"
              type="button"
              data-ui-action="edit-project"
              data-project-id="${escapeHTML(
        screen.project.id,
      )}"
           >
          <img
            src="${editIcon}"
            alt=""
            aria-hidden="true"
           >

          Edit Project
        </button>

            <button
              class="project-management__delete"
              type="button"
              data-ui-action="delete-project"
              data-project-id="${escapeHTML(
        screen.project.id,
      )}"
            >
              Delete Project
            </button>
          </div>
        `
      : ""
    }

        </div>

        <div class="workspace-header__actions">
          <label class="search-control">
            <span class="sr-only">
              Search missions
            </span>

            <img
              src="${searchIcon}"
              alt=""
              aria-hidden="true"
            >

            <input
              type="search"
              data-task-search
              value="${escapeHTML(searchQuery)}"
              placeholder="Search missions"
              aria-label="Search missions"
              autocomplete="off"
            >
          </label>

          <button
            class="filter-button${filters.status !== "all" ||
      filters.priority !== "all"
      ? " filter-button--active"
      : ""
    }"
            type="button"
            data-shell-action="toggle-filters"
            aria-expanded="${filtersOpen}"
          >
            <img
              src="${filterIcon}"
              alt=""
              aria-hidden="true"
            >

            <span>
              Filter${filters.status !== "all" ||
      filters.priority !== "all"
      ? ` (${Number(filters.status !== "all") +
      Number(filters.priority !== "all")
      })`
      : ""
    }
            </span>

            <img
              class="filter-button__chevron"
              src="${chevronDownLightIcon}"
              alt=""
              aria-hidden="true"
            >
          </button>

          <button
            class="add-mission-button"
            type="button"
            data-ui-action="add-mission"
          >
            <img
              src="${plusIcon}"
              alt=""
              aria-hidden="true"
            >

            <span>Add Mission</span>
          </button>
        </div>
      </header>

      ${createFilterPanel(
      filters,
      screen,
      filtersOpen,
    )}

      ${createProgressMarkup(screenTasks)}

      <div class="mission-groups">
        ${visibleGroups.length > 0
      ? visibleGroups
        .map((group) =>
          createTaskGroup(
            group,
            projects,
            currentDate,
          ),
        )
        .join("")
      : createEmptyState(screen.emptyState)
    }
      </div>

      ${createFooterMarkup()}
    </div>
  `;
}

function createApplicationMarkup({
  projects,
  selection,
  screen,
  currentDate,
  filters,
  filtersOpen,
  searchQuery,
  sidebarCollapsed,
  mobileSidebarOpen,
}) {
  const shellClasses = ["app-shell"];

  if (sidebarCollapsed) {
    shellClasses.push("sidebar-is-collapsed");
  }

  if (mobileSidebarOpen) {
    shellClasses.push("sidebar-is-open");
  }

  return `
    <div class="${shellClasses.join(" ")}">
      ${createSidebarMarkup(
    projects,
    selection,
    sidebarCollapsed,
  )}

      <div
        class="sidebar-backdrop"
        data-shell-action="close-sidebar"
        aria-hidden="true"
      ></div>

      <header class="mobile-header">
        <button
          class="mobile-header__menu"
          type="button"
          data-shell-action="open-sidebar"
          aria-label="Open navigation"
          aria-expanded="${mobileSidebarOpen}"
        >
          <img
            src="${menuIcon}"
            alt=""
            aria-hidden="true"
          >
        </button>

        <div class="mobile-header__brand">
          <img
            src="${emblemGold}"
            alt=""
            aria-hidden="true"
          >

          <span>${APP_BRAND_NAME}</span>
        </div>

        <button
          class="mobile-header__add"
          type="button"
          data-ui-action="add-mission"
          aria-label="Add mission"
        >
          <img
            src="${plusIcon}"
            alt=""
            aria-hidden="true"
          >
        </button>
      </header>

      <main
        class="workspace"
        id="main-workspace"
      >
        ${createWorkspaceMarkup(
    screen,
    projects,
    currentDate,
    filters,
    filtersOpen,
    searchQuery,
  )}
      </main>
    </div>
  `;
}

export function renderAppShell(
  rootElement,
  applicationState,
) {
  const uiState = {
    selection: {
      kind: "view",
      id: "today",
    },

    sidebarCollapsed: false,
    mobileSidebarOpen: false,
    filtersOpen: false,
    filters: {
      ...DEFAULT_TASK_FILTERS,
    },
    searchQuery: "",
  };

  let searchTimerId = null;

  function render() {
    uiState.selection = normalizeSelection(
      applicationState,
      uiState.selection,
    );

    const currentDate = new Date();

    const screen = getScreenData(
      applicationState,
      uiState.selection,
      currentDate,
      {
        ...uiState.filters,
        query: uiState.searchQuery,
      },
    );

    rootElement.innerHTML = createApplicationMarkup({
      projects: applicationState.projects,
      selection: uiState.selection,
      screen,
      currentDate,
      filters: uiState.filters,
      filtersOpen: uiState.filtersOpen,
      searchQuery: uiState.searchQuery,
      sidebarCollapsed:
        uiState.sidebarCollapsed,
      mobileSidebarOpen:
        uiState.mobileSidebarOpen,
    });

    document.title =
      `${screen.title} | ${APP_NAME}`;
  }

  function setMobileSidebar(open) {
    uiState.mobileSidebarOpen = open;

    const appShell =
      rootElement.querySelector(".app-shell");

    const menuButton =
      rootElement.querySelector(
        ".mobile-header__menu",
      );

    appShell?.classList.toggle(
      "sidebar-is-open",
      open,
    );

    menuButton?.setAttribute(
      "aria-expanded",
      String(open),
    );
  }

  function toggleCollapsedSidebar() {
    uiState.sidebarCollapsed =
      !uiState.sidebarCollapsed;

    const appShell =
      rootElement.querySelector(".app-shell");

    const collapseButton =
      rootElement.querySelector(
        ".sidebar__collapse",
      );

    appShell?.classList.toggle(
      "sidebar-is-collapsed",
      uiState.sidebarCollapsed,
    );

    collapseButton?.setAttribute(
      "aria-expanded",
      String(!uiState.sidebarCollapsed),
    );

    collapseButton?.setAttribute(
      "aria-label",
      uiState.sidebarCollapsed
        ? "Expand sidebar"
        : "Collapse sidebar",
    );
  }

  function handleRootClick(event) {
    if (!(event.target instanceof Element)) {
      return;
    }

    const navigationButton =
      event.target.closest(
        "[data-navigation-kind]",
      );

    if (
      navigationButton &&
      rootElement.contains(navigationButton)
    ) {
      uiState.selection = {
        kind:
          navigationButton.dataset.navigationKind,

        id:
          navigationButton.dataset.navigationId,
      };

      uiState.mobileSidebarOpen = false;
      uiState.filtersOpen = false;

      render();

      const workspace =
        rootElement.querySelector(".workspace");

      if (workspace) {
        workspace.scrollTop = 0;
      }

      return;
    }

    const shellActionButton =
      event.target.closest(
        "[data-shell-action]",
      );

    if (!shellActionButton) {
      return;
    }

    const action =
      shellActionButton.dataset.shellAction;

    if (action === "open-sidebar") {
      setMobileSidebar(true);
      return;
    }

    if (action === "close-sidebar") {
      setMobileSidebar(false);
      return;
    }

    if (action === "toggle-collapse") {
      toggleCollapsedSidebar();
      return;
    }

    if (action === "toggle-filters") {
      uiState.filtersOpen =
        !uiState.filtersOpen;

      render();
      return;
    }

    if (action === "reset-filters") {
      uiState.filters = {
        ...DEFAULT_TASK_FILTERS,
      };

      render();
    }
  }

  function handleRootChange(event) {
    if (!(event.target instanceof HTMLSelectElement)) {
      return;
    }

    const filterName =
      event.target.dataset.taskFilter;

    if (
      filterName !== "status" &&
      filterName !== "priority"
    ) {
      return;
    }

    uiState.filters = {
      ...uiState.filters,
      [filterName]: event.target.value,
    };

    render();
  }

  function handleRootInput(event) {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }

    if (!event.target.matches("[data-task-search]")) {
      return;
    }

    uiState.searchQuery = event.target.value;

    if (searchTimerId !== null) {
      window.clearTimeout(searchTimerId);
    }

    searchTimerId = window.setTimeout(() => {
      render();

      const searchInput = rootElement.querySelector(
        "[data-task-search]",
      );

      if (searchInput instanceof HTMLInputElement) {
        const caretPosition = searchInput.value.length;

        searchInput.focus({
          preventScroll: true,
        });

        searchInput.setSelectionRange(
          caretPosition,
          caretPosition,
        );
      }

      searchTimerId = null;
    }, 180);
  }

  function handleEscapeKey(event) {
    if (event.key === "Escape") {
      if (uiState.filtersOpen) {
        uiState.filtersOpen = false;
        render();
        return;
      }

      setMobileSidebar(false);
    }
  }

  function handleWindowResize() {
    if (window.innerWidth > 980) {
      setMobileSidebar(false);
    }
  }

  rootElement.addEventListener(
    "click",
    handleRootClick,
  );

  rootElement.addEventListener(
    "change",
    handleRootChange,
  );

  rootElement.addEventListener(
    "input",
    handleRootInput,
  );

  document.addEventListener(
    "keydown",
    handleEscapeKey,
  );

  window.addEventListener(
    "resize",
    handleWindowResize,
  );

  const unsubscribe =
    applicationState.subscribe(render);

  render();

  const destroyFormController =
    createFormController({
      rootElement,
      applicationState,

      getSelectedProjectId() {
        if (
          uiState.selection.kind === "project"
        ) {
          return uiState.selection.id;
        }

        return "inbox";
      },

      selectProject(projectId) {
        uiState.selection = {
          kind: "project",
          id: projectId,
        };

        render();
      },
    });

  return function destroyAppShell() {
    unsubscribe();
    destroyFormController();

    rootElement.removeEventListener(
      "click",
      handleRootClick,
    );

    rootElement.removeEventListener(
      "change",
      handleRootChange,
    );

    rootElement.removeEventListener(
      "input",
      handleRootInput,
    );

    if (searchTimerId !== null) {
      window.clearTimeout(searchTimerId);
    }

    document.removeEventListener(
      "keydown",
      handleEscapeKey,
    );

    window.removeEventListener(
      "resize",
      handleWindowResize,
    );
  };
}