import {
    addDays,
    format,
    subDays,
} from "date-fns";

import {
    TODO_PRIORITY,
    TODO_STATUS,
} from "../constants.js";

export function seedDevelopmentData(
    applicationState,
) {
    const alreadyContainsUserData =
        applicationState.projects.length > 1 ||
        applicationState.todos.length > 0;

    if (alreadyContainsUserData) {
        return false;
    }

    const portfolio =
        applicationState.createProject({
            name: "Portfolio Evolution",
            description:
                "Refine the developer portfolio, strengthen its case studies and prepare it for new opportunities.",
        });

    const solaris =
        applicationState.createProject({
            name: "Solaris Development",
            description:
                "Build and document applications belonging to the Solaris portfolio universe.",
        });

    const learning =
        applicationState.createProject({
            name: "Learning Path",
            description:
                "Organize JavaScript lessons, exercises and development milestones.",
        });

    const personal =
        applicationState.createProject({
            name: "Personal Orbit",
            description:
                "Keep personal administration and planning moving forward.",
        });

    const today = new Date();

    applicationState.createTodo({
        title: "Reply to freelance project inquiry",
        description:
            "Review the project requirements and prepare a concise reply.",
        dueDate: format(
            subDays(today, 1),
            "yyyy-MM-dd",
        ),
        priority: TODO_PRIORITY.HIGH,
        status: TODO_STATUS.TODO,
        notes: "",
        projectId: personal.id,
    });

    applicationState.createTodo({
        title: "Complete the application storage layer",
        description:
            "Persist every project and mission mutation.",
        dueDate: format(today, "yyyy-MM-dd"),
        priority: TODO_PRIORITY.HIGH,
        status: TODO_STATUS.IN_PROGRESS,
        notes: "",
        projectId: solaris.id,
    });

    applicationState.createTodo({
        title: "Refine Mission Queue navigation",
        description:
            "Confirm desktop and mobile navigation behavior.",
        dueDate: format(today, "yyyy-MM-dd"),
        priority: TODO_PRIORITY.MEDIUM,
        status: TODO_STATUS.TODO,
        notes: "",
        projectId: solaris.id,
    });

    applicationState.createTodo({
        title: "Review object architecture notes",
        description:
            "Review the separation between models, state and UI.",
        dueDate: format(today, "yyyy-MM-dd"),
        priority: TODO_PRIORITY.LOW,
        status: TODO_STATUS.COMPLETED,
        notes: "",
        projectId: learning.id,
    });

    applicationState.createTodo({
        title: "Polish the portfolio case study copy",
        description:
            "Improve clarity and explain the development decisions.",
        dueDate: format(
            addDays(today, 1),
            "yyyy-MM-dd",
        ),
        priority: TODO_PRIORITY.MEDIUM,
        status: TODO_STATUS.IN_PROGRESS,
        notes: "",
        projectId: portfolio.id,
    });

    applicationState.createTodo({
        title: "Audit portfolio accessibility",
        description:
            "Review keyboard access, color contrast and labels.",
        dueDate: format(
            addDays(today, 4),
            "yyyy-MM-dd",
        ),
        priority: TODO_PRIORITY.HIGH,
        status: TODO_STATUS.TODO,
        notes: "",
        projectId: portfolio.id,
    });

    applicationState.createTodo({
        title: "Update the portfolio README",
        description:
            "Add the final screenshots and project overview.",
        dueDate: format(
            addDays(today, 6),
            "yyyy-MM-dd",
        ),
        priority: TODO_PRIORITY.LOW,
        status: TODO_STATUS.COMPLETED,
        notes: "",
        projectId: portfolio.id,
    });

    applicationState.createTodo({
        title: "Plan the next JavaScript learning block",
        description:
            "Prepare the next sequence of lessons and exercises.",
        dueDate: format(
            addDays(today, 10),
            "yyyy-MM-dd",
        ),
        priority: TODO_PRIORITY.LOW,
        status: TODO_STATUS.TODO,
        notes: "",
        projectId: learning.id,
    });

    return true;
}