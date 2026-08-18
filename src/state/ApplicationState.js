import {
    Project,
    Todo,
} from "../models/index.js";

const INBOX_PROJECT_ID = "inbox";
const INBOX_PROJECT_NAME = "Inbox";
const INBOX_PROJECT_DESCRIPTION =
    "Missions that are not assigned to a custom project.";

export class ApplicationState {
    #projects;
    #todos;
    #listeners = new Set();

    constructor({
        projects = [],
        todos = [],
    } = {}) {
        if (!Array.isArray(projects)) {
            throw new TypeError("Projects must be provided as an array.");
        }

        if (!Array.isArray(todos)) {
            throw new TypeError("Todos must be provided as an array.");
        }

        this.#projects = projects.map((project) => {
            if (project instanceof Project) {
                return project;
            }

            return new Project(project);
        });

        this.#todos = todos.map((todo) => {
            if (todo instanceof Todo) {
                return todo;
            }

            return new Todo(todo);
        });

        this.#createInboxIfMissing();
        this.#validateStoredData();
        this.#repairOrphanTodos();
    }

    get projects() {
        return [...this.#projects];
    }

    get todos() {
        return [...this.#todos];
    }

    subscribe(listener) {
        if (typeof listener !== "function") {
            throw new TypeError(
                "A state listener must be a function.",
            );
        }

        this.#listeners.add(listener);

        return () => {
            this.#listeners.delete(listener);
        };
    }

    getProjectById(projectId) {
        return this.#projects.find(
            (project) => project.id === projectId,
        );
    }

    getTodoById(todoId) {
        return this.#todos.find(
            (todo) => todo.id === todoId,
        );
    }

    getTodosByProject(projectId) {
        this.#requireProject(projectId);

        return this.#todos.filter(
            (todo) => todo.projectId === projectId,
        );
    }

    createProject(projectData = {}) {
        this.#assertUniqueProjectName(projectData.name);

        const project = new Project(projectData);

        if (this.getProjectById(project.id)) {
            throw new Error(
                `A project with the ID "${project.id}" already exists.`,
            );
        }

        this.#projects.push(project);
        this.#notifyChange();

        return project;
    }

    updateProject(projectId, updates = {}) {
        const project = this.#requireProject(projectId);

        if (
            projectId === INBOX_PROJECT_ID &&
            Object.hasOwn(updates, "name") &&
            updates.name.trim().toLowerCase() !==
            INBOX_PROJECT_NAME.toLowerCase()
        ) {
            throw new Error(
                "The Inbox project cannot be renamed.",
            );
        }

        if (Object.hasOwn(updates, "name")) {
            this.#assertUniqueProjectName(
                updates.name,
                projectId,
            );
        }

        project.update(updates);
        this.#notifyChange();

        return project;
    }

    renameProject(projectId, newName) {
        return this.updateProject(projectId, {
            name: newName,
        });
    }

    deleteProject(projectId) {
        if (projectId === INBOX_PROJECT_ID) {
            throw new Error(
                "The Inbox project cannot be deleted.",
            );
        }

        const project = this.#requireProject(projectId);

        const remainingProjects =
            this.#projects.filter(
                (currentProject) =>
                    currentProject.id !== projectId,
            );

        if (
            remainingProjects.length !==
            this.#projects.length - 1
        ) {
            throw new Error(
                `Project "${projectId}" could not be deleted safely.`,
            );
        }

        this.#todos.forEach((todo) => {
            if (todo.projectId === projectId) {
                todo.update({
                    projectId: INBOX_PROJECT_ID,
                });
            }
        });

        this.#projects = remainingProjects;
        this.#notifyChange();

        return project;
    }

    createTodo(todoData = {}) {
        const projectId =
            todoData.projectId ?? INBOX_PROJECT_ID;

        this.#requireProject(projectId);

        const todo = new Todo({
            ...todoData,
            projectId,
        });

        if (this.getTodoById(todo.id)) {
            throw new Error(
                `A todo with the ID "${todo.id}" already exists.`,
            );
        }

        this.#todos.push(todo);
        this.#notifyChange();

        return todo;
    }

    updateTodo(todoId, updates = {}) {
        const todo = this.#requireTodo(todoId);

        if (Object.hasOwn(updates, "projectId")) {
            this.#requireProject(updates.projectId);
        }

        todo.update(updates);
        this.#notifyChange();

        return todo;
    }

    deleteTodo(todoId) {
        const todo = this.#requireTodo(todoId);

        const todoIndex = this.#todos.findIndex(
            (currentTodo) => currentTodo.id === todoId,
        );

        this.#todos.splice(todoIndex, 1);
        this.#notifyChange();

        return todo;
    }

    setTodoStatus(todoId, status) {
        const todo = this.#requireTodo(todoId);

        todo.setStatus(status);
        this.#notifyChange();

        return todo;
    }

    toggleTodoCompleted(todoId) {
        const todo = this.#requireTodo(todoId);

        todo.toggleCompleted();
        this.#notifyChange();

        return todo;
    }

    moveTodo(todoId, projectId) {
        const todo = this.#requireTodo(todoId);

        this.#requireProject(projectId);

        todo.update({
            projectId,
        });

        this.#notifyChange();

        return todo;
    }

    toJSON() {
        return {
            projects: this.#projects,
            todos: this.#todos,
        };
    }

    static fromJSON(savedData = {}) {
        if (
            savedData === null ||
            typeof savedData !== "object" ||
            Array.isArray(savedData)
        ) {
            throw new TypeError(
                "Saved application data must be an object.",
            );
        }

        return new ApplicationState({
            projects: savedData.projects ?? [],
            todos: savedData.todos ?? [],
        });
    }

    #createInboxIfMissing() {
        const inboxExists = this.#projects.some(
            (project) =>
                project.id === INBOX_PROJECT_ID,
        );

        if (inboxExists) {
            return;
        }

        const inbox = new Project({
            id: INBOX_PROJECT_ID,
            name: INBOX_PROJECT_NAME,
            description: INBOX_PROJECT_DESCRIPTION,
        });

        this.#projects.unshift(inbox);
    }

    #validateStoredData() {
        const projectIds = new Set();
        const projectNames = new Set();

        this.#projects.forEach((project) => {
            if (projectIds.has(project.id)) {
                throw new Error(
                    `Duplicate project ID found: "${project.id}".`,
                );
            }

            projectIds.add(project.id);

            const normalizedName =
                project.name.trim().toLowerCase();

            if (projectNames.has(normalizedName)) {
                throw new Error(
                    `Duplicate project name found: "${project.name}".`,
                );
            }

            projectNames.add(normalizedName);
        });

        const todoIds = new Set();

        this.#todos.forEach((todo) => {
            if (todoIds.has(todo.id)) {
                throw new Error(
                    `Duplicate todo ID found: "${todo.id}".`,
                );
            }

            todoIds.add(todo.id);
        });
    }

    #repairOrphanTodos() {
        const projectIds = new Set(
            this.#projects.map((project) => project.id),
        );

        this.#todos.forEach((todo) => {
            if (!projectIds.has(todo.projectId)) {
                todo.update({
                    projectId: INBOX_PROJECT_ID,
                });
            }
        });
    }

    #requireProject(projectId) {
        const project = this.getProjectById(projectId);

        if (!project) {
            throw new Error(
                `Project "${projectId}" was not found.`,
            );
        }

        return project;
    }

    #requireTodo(todoId) {
        const todo = this.getTodoById(todoId);

        if (!todo) {
            throw new Error(
                `Todo "${todoId}" was not found.`,
            );
        }

        return todo;
    }

    #assertUniqueProjectName(
        projectName,
        ignoredProjectId = null,
    ) {
        if (typeof projectName !== "string") {
            return;
        }

        const normalizedName =
            projectName.trim().toLowerCase();

        const duplicateProject =
            this.#projects.find((project) => {
                return (
                    project.id !== ignoredProjectId &&
                    project.name.trim().toLowerCase() ===
                    normalizedName
                );
            });

        if (duplicateProject) {
            throw new Error(
                `A project named "${projectName.trim()}" already exists.`,
            );
        }
    }

    #notifyChange() {
        this.#listeners.forEach((listener) => {
            listener(this);
        });
    }
}