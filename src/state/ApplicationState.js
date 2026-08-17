import { INBOX_PROJECT_ID } from "../constants.js";
import { Project, Todo } from "../models/index.js";

import {
    validateObject,
    validateRequiredString,
} from "../utils/validation.js";

export class ApplicationState {
    #projects;
    #todos;

    constructor({
        projects = [],
        todos = [],
    } = {}) {
        if (!Array.isArray(projects)) {
            throw new TypeError("Projects must be an array.");
        }

        if (!Array.isArray(todos)) {
            throw new TypeError("Todos must be an array.");
        }

        const restoredProjects = projects.map((project) =>
            project instanceof Project
                ? project
                : Project.fromJSON(project),
        );

        const customProjects = restoredProjects.filter(
            (project) => project.id !== INBOX_PROJECT_ID,
        );

        this.#projects = [
            Project.createInbox(),
            ...customProjects,
        ];

        this.#todos = todos.map((todo) =>
            todo instanceof Todo ? todo : Todo.fromJSON(todo),
        );

        this.#assertUniqueIds(this.#projects, "project");
        this.#assertUniqueIds(this.#todos, "todo");
        this.#assertUniqueProjectNames();
        this.#repairOrphanedTodos();
    }

    get projects() {
        return [...this.#projects];
    }

    get todos() {
        return [...this.#todos];
    }

    getProjectById(projectId) {
        return (
            this.#projects.find(
                (project) => project.id === projectId,
            ) ?? null
        );
    }

    getTodoById(todoId) {
        return (
            this.#todos.find((todo) => todo.id === todoId) ?? null
        );
    }

    getTodosByProject(projectId) {
        const project = this.#requireProject(projectId);

        return this.#todos.filter(
            (todo) => todo.projectId === project.id,
        );
    }

    createProject({
        name,
        description = "",
    } = {}) {
        const project = new Project({
            name,
            description,
        });

        this.#assertProjectNameAvailable(project.name);
        this.#projects.push(project);

        return project;
    }

    updateProject(projectId, changes = {}) {
        const project = this.#requireProject(projectId);
        const validatedChanges = validateObject(
            changes,
            "Project changes",
        );

        if (project.id === INBOX_PROJECT_ID) {
            throw new Error("Inbox cannot be modified.");
        }

        if (Object.hasOwn(validatedChanges, "name")) {
            const proposedName = validateRequiredString(
                validatedChanges.name,
                "Project name",
            );

            this.#assertProjectNameAvailable(
                proposedName,
                project.id,
            );
        }

        project.update(validatedChanges);

        return project;
    }

    renameProject(projectId, name) {
        return this.updateProject(projectId, { name });
    }

    deleteProject(projectId) {
        const project = this.#requireProject(projectId);

        if (project.id === INBOX_PROJECT_ID) {
            throw new Error("Inbox cannot be deleted.");
        }

        let movedTodoCount = 0;

        this.#todos.forEach((todo) => {
            if (todo.projectId === project.id) {
                todo.assignTo(INBOX_PROJECT_ID);
                movedTodoCount += 1;
            }
        });

        const projectIndex = this.#projects.findIndex(
            (currentProject) => currentProject.id === project.id,
        );

        const [deletedProject] = this.#projects.splice(
            projectIndex,
            1,
        );

        return {
            deletedProject,
            movedTodoCount,
        };
    }

    createTodo(data = {}) {
        const validatedData = validateObject(data, "Todo data");
        const todo = new Todo(validatedData);

        this.#requireProject(todo.projectId);
        this.#todos.push(todo);

        return todo;
    }

    updateTodo(todoId, changes = {}) {
        const todo = this.#requireTodo(todoId);
        const validatedChanges = validateObject(
            changes,
            "Todo changes",
        );

        if (Object.hasOwn(validatedChanges, "projectId")) {
            this.#requireProject(validatedChanges.projectId);
        }

        todo.update(validatedChanges);

        return todo;
    }

    deleteTodo(todoId) {
        const todo = this.#requireTodo(todoId);

        const todoIndex = this.#todos.findIndex(
            (currentTodo) => currentTodo.id === todo.id,
        );

        const [deletedTodo] = this.#todos.splice(
            todoIndex,
            1,
        );

        return deletedTodo;
    }

    setTodoStatus(todoId, status) {
        const todo = this.#requireTodo(todoId);
        todo.setStatus(status);

        return todo;
    }

    toggleTodoCompleted(todoId) {
        const todo = this.#requireTodo(todoId);
        todo.toggleCompleted();

        return todo;
    }

    moveTodo(todoId, projectId) {
        const todo = this.#requireTodo(todoId);
        const project = this.#requireProject(projectId);

        todo.assignTo(project.id);

        return todo;
    }

    toJSON() {
        return {
            projects: this.#projects,
            todos: this.#todos,
        };
    }

    static fromJSON(data) {
        if (data === null || data === undefined) {
            return new ApplicationState();
        }

        const validatedData = validateObject(
            data,
            "Application state",
        );

        return new ApplicationState({
            projects: validatedData.projects ?? [],
            todos: validatedData.todos ?? [],
        });
    }

    #requireProject(projectId) {
        const validatedId = validateRequiredString(
            projectId,
            "Project ID",
        );

        const project = this.getProjectById(validatedId);

        if (!project) {
            throw new RangeError(
                `Project "${validatedId}" does not exist.`,
            );
        }

        return project;
    }

    #requireTodo(todoId) {
        const validatedId = validateRequiredString(
            todoId,
            "Todo ID",
        );

        const todo = this.getTodoById(validatedId);

        if (!todo) {
            throw new RangeError(
                `Todo "${validatedId}" does not exist.`,
            );
        }

        return todo;
    }

    #assertProjectNameAvailable(
        projectName,
        excludedProjectId = null,
    ) {
        const normalizedName = projectName.toLowerCase();

        const duplicateProject = this.#projects.find(
            (project) =>
                project.id !== excludedProjectId &&
                project.name.toLowerCase() === normalizedName,
        );

        if (duplicateProject) {
            throw new Error(
                `A project named "${projectName}" already exists.`,
            );
        }
    }

    #assertUniqueProjectNames() {
        const encounteredNames = new Set();

        this.#projects.forEach((project) => {
            const normalizedName = project.name.toLowerCase();

            if (encounteredNames.has(normalizedName)) {
                throw new Error(
                    `Duplicate project name: "${project.name}".`,
                );
            }

            encounteredNames.add(normalizedName);
        });
    }

    #assertUniqueIds(items, itemName) {
        const encounteredIds = new Set();

        items.forEach((item) => {
            if (encounteredIds.has(item.id)) {
                throw new Error(
                    `Duplicate ${itemName} ID: "${item.id}".`,
                );
            }

            encounteredIds.add(item.id);
        });
    }

    #repairOrphanedTodos() {
        const projectIds = new Set(
            this.#projects.map((project) => project.id),
        );

        this.#todos.forEach((todo) => {
            if (!projectIds.has(todo.projectId)) {
                todo.assignTo(INBOX_PROJECT_ID);
            }
        });
    }
}