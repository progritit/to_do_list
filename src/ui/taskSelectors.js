import {
  addDays,
  compareAsc,
  endOfWeek,
  format,
  getYear,
  isAfter,
  isBefore,
  isSameDay,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";

const COMPLETED_STATUS = "completed";

const SMART_VIEW_IDS = new Set([
  "today",
  "upcoming",
  "all",
  "completed",
]);

const VALID_STATUS_FILTERS = new Set([
  "all",
  "todo",
  "in-progress",
  "completed",
]);

const VALID_PRIORITY_FILTERS = new Set([
  "all",
  "low",
  "medium",
  "high",
]);

const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2,
};

export const DEFAULT_TASK_FILTERS = Object.freeze({
  status: "all",
  priority: "all",
});

function getTaskDueDate(task) {
  if (!task.dueDate) {
    return null;
  }

  const parsedDate =
    task.dueDate instanceof Date
      ? task.dueDate
      : parseISO(task.dueDate);

  if (!isValid(parsedDate)) {
    return null;
  }

  return startOfDay(parsedDate);
}

function sortTasks(tasks) {
  return [...tasks].sort((firstTask, secondTask) => {
    const firstIsCompleted =
      firstTask.status === COMPLETED_STATUS;

    const secondIsCompleted =
      secondTask.status === COMPLETED_STATUS;

    if (firstIsCompleted !== secondIsCompleted) {
      return Number(firstIsCompleted) - Number(secondIsCompleted);
    }

    const firstDate = getTaskDueDate(firstTask);
    const secondDate = getTaskDueDate(secondTask);

    if (firstDate && secondDate) {
      const dateComparison = compareAsc(
        firstDate,
        secondDate,
      );

      if (dateComparison !== 0) {
        return dateComparison;
      }
    }

    if (firstDate && !secondDate) {
      return -1;
    }

    if (!firstDate && secondDate) {
      return 1;
    }

    const priorityComparison =
      (priorityOrder[firstTask.priority] ?? 3) -
      (priorityOrder[secondTask.priority] ?? 3);

    if (priorityComparison !== 0) {
      return priorityComparison;
    }

    return firstTask.title.localeCompare(
      secondTask.title,
    );
  });
}

function createGroup(id, title, tasks) {
  return {
    id,
    title,
    tasks: sortTasks(tasks),
  };
}

function normalizeFilters(filters = {}) {
  const status = VALID_STATUS_FILTERS.has(
    filters.status,
  )
    ? filters.status
    : DEFAULT_TASK_FILTERS.status;

  const priority = VALID_PRIORITY_FILTERS.has(
    filters.priority,
  )
    ? filters.priority
    : DEFAULT_TASK_FILTERS.priority;

  const query =
    typeof filters.query === "string"
      ? filters.query.trim()
      : "";

  return {
    status,
    priority,
    query,
  };
}

function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function taskMatchesFilters(
  task,
  filters,
  applicationState,
) {
  const matchesStatus =
    filters.status === "all" ||
    task.status === filters.status;

  const matchesPriority =
    filters.priority === "all" ||
    task.priority === filters.priority;

  const projectName =
    applicationState.getProjectById(
      task.projectId,
    )?.name ?? "";

  const searchableText = normalizeSearchText([
    task.title,
    task.description,
    task.notes,
    task.dueDate,
    task.priority,
    task.status,
    projectName,
  ].join(" "));

  const matchesQuery =
    !filters.query ||
    searchableText.includes(
      normalizeSearchText(filters.query),
    );

  return (
    matchesStatus &&
    matchesPriority &&
    matchesQuery
  );
}

function applyFilters(
  screen,
  requestedFilters,
  applicationState,
) {
  const filters = normalizeFilters(requestedFilters);

  const unfilteredTaskCount = screen.groups.reduce(
    (total, group) => total + group.tasks.length,
    0,
  );

  const groups = screen.groups.map((group) => {
    return createGroup(
      group.id,
      group.title,
      group.tasks.filter((task) => {
        return taskMatchesFilters(
          task,
          filters,
          applicationState,
        );
      }),
    );
  });

  const filteredTaskCount = groups.reduce(
    (total, group) => total + group.tasks.length,
    0,
  );

  const filtersAreActive =
    filters.status !== "all" ||
    filters.priority !== "all" ||
    Boolean(filters.query);

  const noMatchingTasks =
    filtersAreActive &&
    unfilteredTaskCount > 0 &&
    filteredTaskCount === 0;

  return {
    ...screen,
    groups,
    filters,
    unfilteredTaskCount,
    filteredTaskCount,
    emptyState: noMatchingTasks
      ? {
          title: "No matching missions",
          message:
            "Try changing or resetting the active filters.",
        }
      : screen.emptyState,
  };
}

function getTodayScreen(todos, currentDate) {
  const todayStart = startOfDay(currentDate);

  const overdueTasks = todos.filter((todo) => {
    const dueDate = getTaskDueDate(todo);

    return (
      todo.status !== COMPLETED_STATUS &&
      dueDate !== null &&
      isBefore(dueDate, todayStart)
    );
  });

  const todayTasks = todos.filter((todo) => {
    const dueDate = getTaskDueDate(todo);

    return (
      dueDate !== null &&
      isSameDay(dueDate, todayStart)
    );
  });

  return {
    eyebrow: "Daily overview",
    title: "Today",
    description:
      "A focused view of the missions requiring your attention.",
    groups: [
      createGroup("overdue", "Overdue", overdueTasks),
      createGroup("today", "Today", todayTasks),
    ],
    emptyState: {
      title: "Your day is clear",
      message:
        "There are no overdue missions or missions scheduled for today.",
    },
    project: null,
  };
}

function getUpcomingScreen(todos, currentDate) {
  const todayStart = startOfDay(currentDate);
  const tomorrow = addDays(todayStart, 1);

  const currentWeekEnd = endOfWeek(todayStart, {
    weekStartsOn: 1,
  });

  const upcomingTasks = todos.filter((todo) => {
    const dueDate = getTaskDueDate(todo);

    return (
      todo.status !== COMPLETED_STATUS &&
      dueDate !== null &&
      isAfter(dueDate, todayStart)
    );
  });

  const tomorrowTasks = upcomingTasks.filter((todo) => {
    return isSameDay(
      getTaskDueDate(todo),
      tomorrow,
    );
  });

  const thisWeekTasks = upcomingTasks.filter((todo) => {
    const dueDate = getTaskDueDate(todo);

    return (
      !isSameDay(dueDate, tomorrow) &&
      isAfter(dueDate, tomorrow) &&
      !isAfter(dueDate, currentWeekEnd)
    );
  });

  const laterTasks = upcomingTasks.filter((todo) => {
    const dueDate = getTaskDueDate(todo);

    return (
      !isSameDay(dueDate, tomorrow) &&
      isAfter(dueDate, currentWeekEnd)
    );
  });

  return {
    eyebrow: "Forward planning",
    title: "Upcoming",
    description:
      "Review the missions waiting beyond today.",
    groups: [
      createGroup("tomorrow", "Tomorrow", tomorrowTasks),
      createGroup("this-week", "This Week", thisWeekTasks),
      createGroup("later", "Later", laterTasks),
    ],
    emptyState: {
      title: "Nothing is scheduled",
      message:
        "Missions with future due dates will appear here.",
    },
    project: null,
  };
}

function getAllMissionsScreen(todos) {
  return {
    eyebrow: "Complete mission index",
    title: "All Missions",
    description:
      "Every active and completed mission across your projects.",
    groups: [
      createGroup("all-missions", "All Missions", todos),
    ],
    emptyState: {
      title: "No missions yet",
      message:
        "Create your first mission to begin organizing your queue.",
    },
    project: null,
  };
}

function getCompletedScreen(todos) {
  const completedTasks = todos.filter(
    (todo) => todo.status === COMPLETED_STATUS,
  );

  return {
    eyebrow: "Mission archive",
    title: "Completed",
    description:
      "A record of the missions you have already completed.",
    groups: [
      createGroup(
        "completed-missions",
        "Completed Missions",
        completedTasks,
      ),
    ],
    emptyState: {
      title: "No completed missions",
      message:
        "Missions will appear here when they are completed.",
    },
    project: null,
  };
}

function getProjectScreen(applicationState, projectId) {
  const project = applicationState.getProjectById(projectId);

  if (!project) {
    return getProjectScreen(applicationState, "inbox");
  }

  const projectTasks =
    applicationState.getTodosByProject(project.id);

  const fallbackDescription =
    project.id === "inbox"
      ? "Missions that have not been assigned to a custom project."
      : "A dedicated workspace for this project's missions.";

  return {
    eyebrow:
      project.id === "inbox"
        ? "Permanent project"
        : "Project workspace",
    title: project.name,
    description: project.description || fallbackDescription,
    project: {
      id: project.id,
      name: project.name,
    },
    groups: [
      createGroup(
        "project-missions",
        "Project Missions",
        projectTasks,
      ),
    ],
    emptyState: {
      title: "This project is ready",
      message:
        "There are no missions assigned to this project yet.",
    },
  };
}

export function normalizeSelection(
  applicationState,
  selection,
) {
  if (
    selection.kind === "view" &&
    SMART_VIEW_IDS.has(selection.id)
  ) {
    return selection;
  }

  if (
    selection.kind === "project" &&
    applicationState.getProjectById(selection.id)
  ) {
    return selection;
  }

  return {
    kind: "view",
    id: "today",
  };
}

export function getScreenData(
  applicationState,
  selection,
  currentDate = new Date(),
  requestedFilters = DEFAULT_TASK_FILTERS,
) {
  const normalizedSelection = normalizeSelection(
    applicationState,
    selection,
  );

  let screen;

  if (normalizedSelection.kind === "project") {
    screen = getProjectScreen(
      applicationState,
      normalizedSelection.id,
    );
  } else {
    const todos = applicationState.todos;

    switch (normalizedSelection.id) {
      case "upcoming":
        screen = getUpcomingScreen(todos, currentDate);
        break;

      case "all":
        screen = getAllMissionsScreen(todos);
        break;

      case "completed":
        screen = getCompletedScreen(todos);
        break;

      case "today":
      default:
        screen = getTodayScreen(todos, currentDate);
        break;
    }
  }

  return applyFilters(
    screen,
    requestedFilters,
    applicationState,
  );
}

export function getScreenTasks(screenData) {
  return screenData.groups.flatMap(
    (group) => group.tasks,
  );
}

export function formatTaskDueDate(
  task,
  currentDate = new Date(),
) {
  const dueDate = getTaskDueDate(task);

  if (!dueDate) {
    return "No due date";
  }

  const todayStart = startOfDay(currentDate);
  const tomorrow = addDays(todayStart, 1);

  if (isSameDay(dueDate, todayStart)) {
    return "Today";
  }

  if (isSameDay(dueDate, tomorrow)) {
    return "Tomorrow";
  }

  if (getYear(dueDate) === getYear(todayStart)) {
    return format(dueDate, "MMM d");
  }

  return format(dueDate, "MMM d, yyyy");
}

export function isTaskOverdue(
  task,
  currentDate = new Date(),
) {
  const dueDate = getTaskDueDate(task);

  return (
    task.status !== COMPLETED_STATUS &&
    dueDate !== null &&
    isBefore(dueDate, startOfDay(currentDate))
  );
}