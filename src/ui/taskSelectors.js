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

const priorityOrder = {
    high: 0,
    medium: 1,
    low: 2,
};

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

        return (
            priorityOrder[firstTask.priority] -
            priorityOrder[secondTask.priority]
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
        showProjectFilters: false,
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
            createGroup(
                "tomorrow",
                "Tomorrow",
                tomorrowTasks,
            ),
            createGroup(
                "this-week",
                "This Week",
                thisWeekTasks,
            ),
            createGroup("later", "Later", laterTasks),
        ],
        emptyState: {
            title: "Nothing is scheduled",
            message:
                "Missions with future due dates will appear here.",
        },
        showProjectFilters: false,
    };
}

function getAllMissionsScreen(todos) {
    return {
        eyebrow: "Complete mission index",
        title: "All Missions",
        description:
            "Every active and completed mission across your projects.",
        groups: [
            createGroup(
                "all-missions",
                "All Missions",
                todos,
            ),
        ],
        emptyState: {
            title: "No missions yet",
            message:
                "Create your first mission to begin organizing your queue.",
        },
        showProjectFilters: false,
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
        showProjectFilters: false,
    };
}

function getProjectScreen(
    applicationState,
    projectId,
) {
    const project =
        applicationState.getProjectById(projectId);

    if (!project) {
        return getProjectScreen(
            applicationState,
            "inbox",
        );
    }

    const projectTasks =
        applicationState.getTodosByProject(project.id);

    const fallbackDescription =
        project.id === "inbox"
            ? "Missions that have not been assigned to a custom project."
            : "A dedicated workspace for this project’s missions.";

    return {
        eyebrow:
            project.id === "inbox"
                ? "Permanent project"
                : "Project workspace",

        title: project.name,

        description:
            project.description || fallbackDescription,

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

        showProjectFilters: true,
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
) {
    const normalizedSelection = normalizeSelection(
        applicationState,
        selection,
    );

    if (normalizedSelection.kind === "project") {
        return getProjectScreen(
            applicationState,
            normalizedSelection.id,
        );
    }

    const todos = applicationState.todos;

    switch (normalizedSelection.id) {
        case "upcoming":
            return getUpcomingScreen(todos, currentDate);

        case "all":
            return getAllMissionsScreen(todos);

        case "completed":
            return getCompletedScreen(todos);

        case "today":
        default:
            return getTodayScreen(todos, currentDate);
    }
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