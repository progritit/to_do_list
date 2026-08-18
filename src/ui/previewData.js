export const previewProjects = [
    {
        id: "portfolio-evolution",
        name: "Portfolio Evolution",
        description:
            "Refine the developer portfolio, strengthen its case studies and prepare it for new opportunities.",
    },
    {
        id: "solaris-development",
        name: "Solaris Development",
        description:
            "Build and document the next applications in the Solaris portfolio universe.",
    },
    {
        id: "learning-path",
        name: "Learning Path",
        description:
            "Organize JavaScript lessons, exercises and development milestones.",
    },
    {
        id: "personal-orbit",
        name: "Personal Orbit",
        description:
            "Keep personal administration and planning moving forward.",
    },
];

export const previewTasks = [
    {
        id: "client-inquiry",
        title: "Reply to freelance project inquiry",
        dueDate: "Overdue · Aug 16",
        projectId: "personal-orbit",
        projectName: "Personal Orbit",
        priority: "high",
        status: "todo",
    },
    {
        id: "storage-layer",
        title: "Complete the application storage layer",
        dueDate: "Today",
        projectId: "solaris-development",
        projectName: "Solaris Development",
        priority: "high",
        status: "in-progress",
    },
    {
        id: "responsive-navigation",
        title: "Refine Mission Queue mobile navigation",
        dueDate: "Today",
        projectId: "solaris-development",
        projectName: "Solaris Development",
        priority: "medium",
        status: "todo",
    },
    {
        id: "architecture-notes",
        title: "Review object architecture notes",
        dueDate: "Today",
        projectId: "learning-path",
        projectName: "Learning Path",
        priority: "low",
        status: "completed",
    },
    {
        id: "case-study-copy",
        title: "Polish the portfolio case study copy",
        dueDate: "Tomorrow",
        projectId: "portfolio-evolution",
        projectName: "Portfolio Evolution",
        priority: "medium",
        status: "in-progress",
    },
    {
        id: "portfolio-accessibility",
        title: "Audit portfolio accessibility",
        dueDate: "Thursday",
        projectId: "portfolio-evolution",
        projectName: "Portfolio Evolution",
        priority: "high",
        status: "todo",
    },
    {
        id: "github-readme",
        title: "Update the portfolio repository README",
        dueDate: "Friday",
        projectId: "portfolio-evolution",
        projectName: "Portfolio Evolution",
        priority: "low",
        status: "completed",
    },
    {
        id: "learning-block",
        title: "Plan the next JavaScript learning block",
        dueDate: "Next week",
        projectId: "learning-path",
        projectName: "Learning Path",
        priority: "low",
        status: "todo",
    },
    {
        id: "admin-notes",
        title: "Archive completed administrative notes",
        dueDate: "Sep 2",
        projectId: "personal-orbit",
        projectName: "Personal Orbit",
        priority: "medium",
        status: "completed",
    },
];

export const previewViews = {
    today: {
        eyebrow: "Daily overview",
        title: "Today",
        description:
            "A focused view of the missions requiring your attention.",
        groups: [
            {
                id: "overdue",
                title: "Overdue",
                taskIds: ["client-inquiry"],
            },
            {
                id: "today",
                title: "Today",
                taskIds: [
                    "storage-layer",
                    "responsive-navigation",
                    "architecture-notes",
                ],
            },
        ],
    },

    upcoming: {
        eyebrow: "Forward planning",
        title: "Upcoming",
        description:
            "Review the missions waiting beyond today.",
        groups: [
            {
                id: "tomorrow",
                title: "Tomorrow",
                taskIds: ["case-study-copy"],
            },
            {
                id: "this-week",
                title: "This Week",
                taskIds: [
                    "portfolio-accessibility",
                    "github-readme",
                ],
            },
            {
                id: "later",
                title: "Later",
                taskIds: [
                    "learning-block",
                    "admin-notes",
                ],
            },
        ],
    },

    all: {
        eyebrow: "Complete mission index",
        title: "All Missions",
        description:
            "Every active and completed mission across your projects.",
        groups: [
            {
                id: "all-missions",
                title: "All Missions",
                taskIds: [
                    "client-inquiry",
                    "storage-layer",
                    "responsive-navigation",
                    "architecture-notes",
                    "case-study-copy",
                    "portfolio-accessibility",
                    "github-readme",
                    "learning-block",
                    "admin-notes",
                ],
            },
        ],
    },

    completed: {
        eyebrow: "Mission archive",
        title: "Completed",
        description:
            "A record of the missions you have already completed.",
        groups: [
            {
                id: "completed-missions",
                title: "Completed Missions",
                taskIds: [
                    "architecture-notes",
                    "github-readme",
                    "admin-notes",
                ],
            },
        ],
    },
};