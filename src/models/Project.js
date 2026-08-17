import { INBOX_PROJECT_ID } from "../constants.js";
import { createId } from "../utils/createId.js";

import {
    validateObject,
    validateOptionalString,
    validateRequiredString,
} from "../utils/validation.js";

export class Project {
    constructor({
        id = createId("project"),
        name = "",
        description = "",
    } = {}) {
        this.id = validateRequiredString(id, "Project ID");

        this.update({
            name,
            description,
        });
    }

    update({
        name = this.name,
        description = this.description,
    } = {}) {
        const validatedValues = {
            name: validateRequiredString(name, "Project name"),
            description: validateOptionalString(
                description,
                "Project description",
            ),
        };

        Object.assign(this, validatedValues);

        return this;
    }

    rename(name) {
        this.name = validateRequiredString(name, "Project name");

        return this;
    }

    setDescription(description) {
        this.description = validateOptionalString(
            description,
            "Project description",
        );

        return this;
    }

    static createInbox() {
        return new Project({
            id: INBOX_PROJECT_ID,
            name: "Inbox",
            description: "Missions waiting to be organized.",
        });
    }

    static fromJSON(data) {
        const validatedData = validateObject(data, "Project data");

        if (!Object.hasOwn(validatedData, "id")) {
            throw new RangeError(
                "Stored project data must contain an ID.",
            );
        }

        return new Project(validatedData);
    }
}