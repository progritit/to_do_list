import {
  format as formatDate,
  isValid,
  parseISO,
} from "date-fns";
import closeIcon from "../assets/icons/actions/close-dark.png";
import calendarIcon from "../assets/icons/actions/calendar-dark.png";
import chevronIcon from "../assets/icons/actions/chevron-down-dark.png";
import deleteIcon from "../assets/icons/actions/delete-trash-coral.png";

const validPriorities = [
  "low",
  "medium",
  "high",
];

const validStatuses = [
  "todo",
  "in-progress",
  "completed",
];

function isISODateString(value) {
  const parsedDate = parseISO(value);

  return (
    isValid(parsedDate) &&
    formatDate(parsedDate, "yyyy-MM-dd") === value
  );
}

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

function createOption(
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

function createProjectOptions(
  projects,
  selectedProjectId,
) {
  return projects
    .map((project) => {
      return createOption(
        escapeHTML(project.id),
        escapeHTML(project.name),
        selectedProjectId,
      );
    })
    .join("");
}

export function createTaskFormMarkup({
  mode,
  task = null,
  projects,
  defaultProjectId = "inbox",
}) {
  const editing = mode === "edit";

  const values = {
    title: task?.title ?? "",
    description: task?.description ?? "",
    projectId:
      task?.projectId ?? defaultProjectId,
    dueDate: task?.dueDate ?? "",
    priority: task?.priority ?? "medium",
    status: task?.status ?? "todo",
    notes: task?.notes ?? "",
  };

  const heading = editing
    ? "Edit Mission"
    : "Create Mission";

  const eyebrow = editing
    ? "Mission refinement"
    : "New assignment";

  return `
    <div class="modal-layer" data-modal-root>
      <button
        class="modal-backdrop"
        type="button"
        data-modal-action="close"
        aria-label="Close mission form"
      ></button>

      <aside
        class="task-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
      >
        <header class="form-dialog__header">
          <div>
            <p class="form-dialog__eyebrow">
              ${eyebrow}
            </p>

            <h2 id="task-form-title">
              ${heading}
            </h2>
          </div>

          <button
            class="form-dialog__close"
            type="button"
            data-modal-action="close"
            aria-label="Close mission form"
          >
            <img
              src="${closeIcon}"
              alt=""
              aria-hidden="true"
            >
          </button>
        </header>

        <form
          class="entity-form task-form"
          data-entity-form="task"
          data-form-mode="${mode}"
          data-entity-id="${escapeHTML(task?.id ?? "")}"
          novalidate
        >
          <p
            class="form-error-summary"
            data-form-error-summary
            role="alert"
            hidden
          ></p>

          <label class="form-field form-field--full">
            <span class="form-field__label">
              Mission title
              <span aria-hidden="true">*</span>
            </span>

            <input
              type="text"
              name="title"
              value="${escapeHTML(values.title)}"
              maxlength="120"
              autocomplete="off"
              required
              autofocus
            >

            <span
              class="form-field__error"
              data-error-for="title"
            ></span>
          </label>

          <label class="form-field form-field--full">
            <span class="form-field__label">
              Description
            </span>

            <textarea
              name="description"
              rows="4"
              maxlength="500"
              placeholder="Describe the mission and its expected result."
            >${escapeHTML(values.description)}</textarea>

            <span
              class="form-field__error"
              data-error-for="description"
            ></span>
          </label>

          <label class="form-field">
            <span class="form-field__label">
              Project
              <span aria-hidden="true">*</span>
            </span>

            <span class="form-select">
              <select name="projectId" required>
                ${createProjectOptions(
                  projects,
                  values.projectId,
                )}
              </select>

              <img
                src="${chevronIcon}"
                alt=""
                aria-hidden="true"
              >
            </span>

            <span
              class="form-field__error"
              data-error-for="projectId"
            ></span>
          </label>

          <label class="form-field">
            <span class="form-field__label">
              Due date
              <span aria-hidden="true">*</span>
            </span>

            <span class="form-date">
              <input
                type="date"
                name="dueDate"
                value="${escapeHTML(values.dueDate)}"
                required
              >

              <img
                src="${calendarIcon}"
                alt=""
                aria-hidden="true"
              >
            </span>

            <span
              class="form-field__error"
              data-error-for="dueDate"
            ></span>
          </label>

          <label class="form-field">
            <span class="form-field__label">
              Priority
            </span>

            <span class="form-select">
              <select name="priority">
                ${createOption(
                  "low",
                  "Low",
                  values.priority,
                )}

                ${createOption(
                  "medium",
                  "Medium",
                  values.priority,
                )}

                ${createOption(
                  "high",
                  "High",
                  values.priority,
                )}
              </select>

              <img
                src="${chevronIcon}"
                alt=""
                aria-hidden="true"
              >
            </span>

            <span
              class="form-field__error"
              data-error-for="priority"
            ></span>
          </label>

          <label class="form-field">
            <span class="form-field__label">
              Status
            </span>

            <span class="form-select">
              <select name="status">
                ${createOption(
                  "todo",
                  "To do",
                  values.status,
                )}

                ${createOption(
                  "in-progress",
                  "In progress",
                  values.status,
                )}

                ${createOption(
                  "completed",
                  "Completed",
                  values.status,
                )}
              </select>

              <img
                src="${chevronIcon}"
                alt=""
                aria-hidden="true"
              >
            </span>

            <span
              class="form-field__error"
              data-error-for="status"
            ></span>
          </label>

          <label class="form-field form-field--full">
            <span class="form-field__label">
              Notes
            </span>

            <textarea
              name="notes"
              rows="5"
              maxlength="2000"
              placeholder="Add context, links or reminders."
            >${escapeHTML(values.notes)}</textarea>

            <span
              class="form-field__error"
              data-error-for="notes"
            ></span>
          </label>

          <footer class="entity-form__footer">
            <button
              class="form-button form-button--secondary"
              type="button"
              data-modal-action="close"
            >
              Cancel
            </button>

            <button
              class="form-button form-button--primary"
              type="submit"
            >
              ${editing ? "Save Changes" : "Create Mission"}
            </button>
          </footer>
        </form>
      </aside>
    </div>
  `;
}

export function createProjectFormMarkup({
  mode,
  project = null,
}) {
  const editing = mode === "edit";

  return `
    <div class="modal-layer" data-modal-root>
      <button
        class="modal-backdrop"
        type="button"
        data-modal-action="close"
        aria-label="Close project form"
      ></button>

      <section
        class="project-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-form-title"
      >
        <header class="form-dialog__header">
          <div>
            <p class="form-dialog__eyebrow">
              ${
                editing
                  ? "Project refinement"
                  : "New project"
              }
            </p>

            <h2 id="project-form-title">
              ${
                editing
                  ? "Edit Project"
                  : "Create Project"
              }
            </h2>
          </div>

          <button
            class="form-dialog__close"
            type="button"
            data-modal-action="close"
            aria-label="Close project form"
          >
            <img
              src="${closeIcon}"
              alt=""
              aria-hidden="true"
            >
          </button>
        </header>

        <form
          class="entity-form project-form"
          data-entity-form="project"
          data-form-mode="${mode}"
          data-entity-id="${escapeHTML(project?.id ?? "")}"
          novalidate
        >
          <p
            class="form-error-summary"
            data-form-error-summary
            role="alert"
            hidden
          ></p>

          <label class="form-field form-field--full">
            <span class="form-field__label">
              Project name
              <span aria-hidden="true">*</span>
            </span>

            <input
              type="text"
              name="name"
              value="${escapeHTML(project?.name ?? "")}"
              maxlength="60"
              autocomplete="off"
              required
              autofocus
            >

            <span
              class="form-field__error"
              data-error-for="name"
            ></span>
          </label>

          <label class="form-field form-field--full">
            <span class="form-field__label">
              Description
            </span>

            <textarea
              name="description"
              rows="5"
              maxlength="300"
              placeholder="What belongs in this project?"
            >${escapeHTML(project?.description ?? "")}</textarea>

            <span
              class="form-field__error"
              data-error-for="description"
            ></span>
          </label>

          <footer class="entity-form__footer">
            <button
              class="form-button form-button--secondary"
              type="button"
              data-modal-action="close"
            >
              Cancel
            </button>

            <button
              class="form-button form-button--primary"
              type="submit"
            >
              ${
                editing
                  ? "Save Changes"
                  : "Create Project"
              }
            </button>
          </footer>
        </form>
      </section>
    </div>
  `;
}

export function createDeleteConfirmationMarkup({
  entityType,
  entityName,
  relatedTaskCount = 0,
}) {
  const deletingProject =
    entityType === "project";

  const message = deletingProject
    ? relatedTaskCount > 0
      ? `${relatedTaskCount} ${
          relatedTaskCount === 1
            ? "mission belongs"
            : "missions belong"
        } to this project. ${
          relatedTaskCount === 1
            ? "It"
            : "They"
        } will be moved safely to Inbox.`
      : "This project contains no missions."
    : "This mission will be permanently removed from the queue.";

  return `
    <div class="modal-layer" data-modal-root>
      <button
        class="modal-backdrop"
        type="button"
        data-modal-action="close"
        aria-label="Cancel deletion"
      ></button>

      <section
        class="confirmation-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        aria-describedby="confirmation-message"
      >
        <div
          class="confirmation-dialog__icon"
          aria-hidden="true"
        >
          <img src="${deleteIcon}" alt="">
        </div>

        <p class="form-dialog__eyebrow">
          Permanent action
        </p>

        <h2 id="confirmation-title">
          Delete
          ${deletingProject ? "Project" : "Mission"}?
        </h2>

        <p class="confirmation-dialog__entity">
          ${escapeHTML(entityName)}
        </p>

        <p
          class="confirmation-dialog__message"
          id="confirmation-message"
        >
          ${message}
        </p>

        <p
          class="confirmation-dialog__error"
          data-confirmation-error
          role="alert"
          hidden
        ></p>

        <footer class="confirmation-dialog__actions">
          <button
            class="form-button form-button--secondary"
            type="button"
            data-modal-action="close"
          >
            Keep
            ${deletingProject ? "Project" : "Mission"}
          </button>

          <button
            class="form-button form-button--danger"
            type="button"
            data-modal-action="confirm-delete"
          >
            Delete Permanently
          </button>
        </footer>
      </section>
    </div>
  `;
}

export function readTaskFormValues(form) {
  const formData = new FormData(form);

  return {
    title:
      String(formData.get("title") ?? "").trim(),

    description:
      String(
        formData.get("description") ?? "",
      ).trim(),

    projectId:
      String(
        formData.get("projectId") ?? "",
      ).trim(),

    dueDate:
      String(
        formData.get("dueDate") ?? "",
      ).trim(),

    priority:
      String(
        formData.get("priority") ?? "",
      ).trim(),

    status:
      String(
        formData.get("status") ?? "",
      ).trim(),

    notes:
      String(formData.get("notes") ?? "").trim(),
  };
}

export function readProjectFormValues(form) {
  const formData = new FormData(form);

  return {
    name:
      String(formData.get("name") ?? "").trim(),

    description:
      String(
        formData.get("description") ?? "",
      ).trim(),
  };
}

export function validateTaskFormValues(
  values,
  applicationState,
) {
  const errors = {};

  if (!values.title) {
    errors.title = "Enter a mission title.";
  } else if (values.title.length > 120) {
    errors.title =
      "The title cannot exceed 120 characters.";
  }

  if (!values.projectId) {
    errors.projectId = "Choose a project.";
  } else if (
    !applicationState.getProjectById(
      values.projectId,
    )
  ) {
    errors.projectId =
      "The selected project no longer exists.";
  }

  if (!values.dueDate) {
    errors.dueDate = "Choose a due date.";
  } else if (!isISODateString(values.dueDate)) {
    errors.dueDate =
      "Enter a valid due date.";
  }

  if (
    !validPriorities.includes(values.priority)
  ) {
    errors.priority =
      "Choose a valid priority.";
  }

  if (!validStatuses.includes(values.status)) {
    errors.status = "Choose a valid status.";
  }

  return errors;
}

export function validateProjectFormValues(
  values,
  applicationState,
  editedProjectId = null,
) {
  const errors = {};

  if (!values.name) {
    errors.name = "Enter a project name.";
  } else if (values.name.length > 60) {
    errors.name =
      "The project name cannot exceed 60 characters.";
  }

  const normalizedName =
    values.name.toLowerCase();

  const duplicateProject =
    applicationState.projects.find((project) => {
      return (
        project.id !== editedProjectId &&
        project.name.trim().toLowerCase() ===
          normalizedName
      );
    });

  if (values.name && duplicateProject) {
    errors.name =
      "A project with this name already exists.";
  }

  return errors;
}

export function displayFormErrors(
  form,
  errors = {},
  generalMessage = "",
) {
  form
    .querySelectorAll("[aria-invalid]")
    .forEach((field) => {
      field.removeAttribute("aria-invalid");
    });

  form
    .querySelectorAll("[data-error-for]")
    .forEach((errorElement) => {
      errorElement.textContent = "";
    });

  const summary = form.querySelector(
    "[data-form-error-summary]",
  );

  summary.hidden = true;
  summary.textContent = "";

  Object.entries(errors).forEach(
    ([fieldName, message]) => {
      const field =
        form.elements.namedItem(fieldName);

      const errorElement = form.querySelector(
        `[data-error-for="${fieldName}"]`,
      );

      field?.setAttribute(
        "aria-invalid",
        "true",
      );

      if (errorElement) {
        errorElement.textContent = message;
      }
    },
  );

  const firstInvalidField =
    form.querySelector("[aria-invalid='true']");

  if (
    Object.keys(errors).length > 0 ||
    generalMessage
  ) {
    summary.hidden = false;

    summary.textContent =
      generalMessage ||
      "Please review the highlighted fields.";

    firstInvalidField?.focus();
  }
}