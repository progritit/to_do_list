import {
    INBOX_PROJECT_ID,
    TODO_PRIORITY,
    TODO_STATUS,
} from "../constants.js";

import { createId } from "../utils/createId.js";

import {
    validateChoice,
    validateDateString,
    validateObject,
    validateOptionalString,
    validateRequiredString,
} from "../utils/validation.js";

const ALLOWED_PRIORITIES = Object.values(TODO_PRIORITY);
const ALLOWED_STATUSES = Object.values(TODO_STATUS);

export class Todo {
    constructor({
        id = createId("todo"),
        title = "",
        description = "",
        dueDate = "",
        priority = TODO_PRIORITY.LOW,
        status = TODO_STATUS.TODO,
        notes = "",
        projectId = INBOX_PROJECT_ID,
    } = {}) {
        this.id = validateRequiredString(id, "Todo ID");

        this.update({
            title,
            description,
            dueDate,
            priority,
            status,
            notes,
            projectId,
        });
    }

    update({
        title = this.title,
        description = this.description,
        dueDate = this.dueDate,
        priority = this.priority,
        status = this.status,
        notes = this.notes,
        projectId = this.projectId,
    } = {}) {
        const validatedValues = {
            title: validateRequiredString(title, "Todo title"),
            description: validateOptionalString(
                description,
                "Todo description",
            ),
            dueDate: validateDateString(dueDate),
            priority: validateChoice(
                priority,
                ALLOWED_PRIORITIES,
                "Todo priority",
            ),
            status: validateChoice(
                status,
                ALLOWED_STATUSES,
                "Todo status",
            ),
            notes: validateOptionalString(notes, "Todo notes"),
            projectId: validateRequiredString(
                projectId,
                "Todo project ID",
            ),
        };

        Object.assign(this, validatedValues);

        return this;
    }

    setStatus(status) {
        this.status = validateChoice(
            status,
            ALLOWED_STATUSES,
            "Todo status",
        );

        return this;
    }

    toggleCompleted() {
        const nextStatus =
            this.status === TODO_STATUS.COMPLETED
                ? TODO_STATUS.TODO
                : TODO_STATUS.COMPLETED;

        return this.setStatus(nextStatus);
    }

    assignTo(projectId) {
        this.projectId = validateRequiredString(
            projectId,
            "Todo project ID",
        );

        return this;
    }

    static fromJSON(data) {
        const validatedData = validateObject(data, "Todo data");

        if (!Object.hasOwn(validatedData, "id")) {
            throw new RangeError("Stored todo data must contain an ID.");
        }

        return new Todo(validatedData);
    }
}