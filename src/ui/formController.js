import {
    createDeleteConfirmationMarkup,
    createProjectFormMarkup,
    createTaskFormMarkup,
    displayFormErrors,
    readProjectFormValues,
    readTaskFormValues,
    validateProjectFormValues,
    validateTaskFormValues,
} from "./forms.js";

export function createFormController({
    rootElement,
    applicationState,
    getSelectedProjectId,
    selectProject,
}) {
    let modalElement = null;

    let modalState = null;

    function closeModal() {
        modalElement?.remove();

        modalElement = null;
        modalState = null;

        document.body.classList.remove("modal-open");
    }

    function mountModal(markup, state) {
        closeModal();

        document.body.insertAdjacentHTML(
            "beforeend",
            markup,
        );

        modalElement = document.querySelector(
            "[data-modal-root]",
        );

        modalState = state;

        document.body.classList.add("modal-open");

        window.requestAnimationFrame(() => {
            modalElement
                ?.querySelector("[autofocus]")
                ?.focus();
        });
    }

    function openTaskForm(
        mode,
        taskId = null,
    ) {
        const task =
            mode === "edit"
                ? applicationState.getTodoById(taskId)
                : null;

        if (mode === "edit" && !task) {
            return;
        }

        mountModal(
            createTaskFormMarkup({
                mode,
                task,
                projects: applicationState.projects,
                defaultProjectId:
                    getSelectedProjectId(),
            }),
            {
                type: "task-form",
                mode,
                entityId: taskId,
            },
        );
    }

    function openProjectForm(
        mode,
        projectId = null,
    ) {
        const project =
            mode === "edit"
                ? applicationState.getProjectById(
                    projectId,
                )
                : null;

        if (
            mode === "edit" &&
            (!project || project.id === "inbox")
        ) {
            return;
        }

        mountModal(
            createProjectFormMarkup({
                mode,
                project,
            }),
            {
                type: "project-form",
                mode,
                entityId: projectId,
            },
        );
    }

    function openTaskDeleteConfirmation(
        taskId,
    ) {
        const task =
            applicationState.getTodoById(taskId);

        if (!task) {
            return;
        }

        mountModal(
            createDeleteConfirmationMarkup({
                entityType: "task",
                entityName: task.title,
            }),
            {
                type: "delete-confirmation",
                entityType: "task",
                entityId: task.id,
            },
        );
    }

    function openProjectDeleteConfirmation(
        projectId,
    ) {
        const project =
            applicationState.getProjectById(
                projectId,
            );

        if (
            !project ||
            project.id === "inbox"
        ) {
            return;
        }

        const projectTasks =
            applicationState.getTodosByProject(
                project.id,
            );

        mountModal(
            createDeleteConfirmationMarkup({
                entityType: "project",
                entityName: project.name,
                relatedTaskCount:
                    projectTasks.length,
            }),
            {
                type: "delete-confirmation",
                entityType: "project",
                entityId: project.id,
            },
        );
    }

    function handleRootClick(event) {
        if (!(event.target instanceof Element)) {
            return;
        }

        const actionButton = event.target.closest(
            "[data-ui-action]",
        );

        if (
            !actionButton ||
            !rootElement.contains(actionButton)
        ) {
            return;
        }

        const action =
            actionButton.dataset.uiAction;

        const taskId =
            actionButton.dataset.taskId;

        const projectId =
            actionButton.dataset.projectId;

        switch (action) {
            case "add-mission":
                openTaskForm("create");
                break;

            case "edit-task":
                openTaskForm("edit", taskId);
                break;

            case "delete-task":
                openTaskDeleteConfirmation(taskId);
                break;

            case "toggle-task":
                try {
                    applicationState.toggleTodoCompleted(
                        taskId,
                    );
                } catch (error) {
                    console.error(
                        "The mission could not be updated.",
                        error,
                    );
                }
                break;

            case "new-project":
                openProjectForm("create");
                break;

            case "edit-project":
                openProjectForm(
                    "edit",
                    projectId,
                );
                break;

            case "delete-project":
                openProjectDeleteConfirmation(
                    projectId,
                );
                break;

            default:
                break;
        }
    }

    function handleTaskFormSubmit(form) {
        const values = readTaskFormValues(form);

        const errors = validateTaskFormValues(
            values,
            applicationState,
        );

        if (Object.keys(errors).length > 0) {
            displayFormErrors(form, errors);
            return;
        }

        try {
            if (form.dataset.formMode === "edit") {
                applicationState.updateTodo(
                    form.dataset.entityId,
                    values,
                );
            } else {
                applicationState.createTodo(values);
            }

            closeModal();
        } catch (error) {
            displayFormErrors(
                form,
                {},
                error.message ||
                "The mission could not be saved.",
            );
        }
    }

    function handleProjectFormSubmit(form) {
        const values =
            readProjectFormValues(form);

        const editedProjectId =
            form.dataset.formMode === "edit"
                ? form.dataset.entityId
                : null;

        const errors =
            validateProjectFormValues(
                values,
                applicationState,
                editedProjectId,
            );

        if (Object.keys(errors).length > 0) {
            displayFormErrors(form, errors);
            return;
        }

        try {
            let project;

            if (form.dataset.formMode === "edit") {
                project =
                    applicationState.updateProject(
                        editedProjectId,
                        values,
                    );
            } else {
                project =
                    applicationState.createProject(
                        values,
                    );
            }

            closeModal();
            selectProject(project.id);
        } catch (error) {
            displayFormErrors(
                form,
                {},
                error.message ||
                "The project could not be saved.",
            );
        }
    }

    function handleDocumentSubmit(event) {
        const form = event.target.closest(
            "[data-entity-form]",
        );

        if (!form || !modalElement?.contains(form)) {
            return;
        }

        event.preventDefault();

        if (
            form.dataset.entityForm === "task"
        ) {
            handleTaskFormSubmit(form);
            return;
        }

        if (
            form.dataset.entityForm === "project"
        ) {
            handleProjectFormSubmit(form);
        }
    }

    function confirmDeletion() {
        if (
            modalState?.type !==
            "delete-confirmation"
        ) {
            return;
        }

        try {
            if (
                modalState.entityType === "task"
            ) {
                applicationState.deleteTodo(
                    modalState.entityId,
                );

                closeModal();
                return;
            }

            applicationState.deleteProject(
                modalState.entityId,
            );

            closeModal();
            selectProject("inbox");
        } catch (error) {
            const errorElement =
                modalElement?.querySelector(
                    "[data-confirmation-error]",
                );

            if (errorElement) {
                errorElement.hidden = false;

                errorElement.textContent =
                    error.message ||
                    "The item could not be deleted.";
            }
        }
    }

    function handleDocumentClick(event) {
        if (!(event.target instanceof Element)) {
            return;
        }

        const modalActionButton =
            event.target.closest(
                "[data-modal-action]",
            );

        if (
            !modalActionButton ||
            !modalElement?.contains(
                modalActionButton,
            )
        ) {
            return;
        }

        const action =
            modalActionButton.dataset.modalAction;

        if (action === "close") {
            closeModal();
            return;
        }

        if (action === "confirm-delete") {
            confirmDeletion();
        }
    }

    function handleEscapeKey(event) {
        if (
            event.key === "Escape" &&
            modalElement
        ) {
            closeModal();
        }
    }

    rootElement.addEventListener(
        "click",
        handleRootClick,
    );

    document.addEventListener(
        "click",
        handleDocumentClick,
    );

    document.addEventListener(
        "submit",
        handleDocumentSubmit,
    );

    document.addEventListener(
        "keydown",
        handleEscapeKey,
    );

    return function destroyFormController() {
        closeModal();

        rootElement.removeEventListener(
            "click",
            handleRootClick,
        );

        document.removeEventListener(
            "click",
            handleDocumentClick,
        );

        document.removeEventListener(
            "submit",
            handleDocumentSubmit,
        );

        document.removeEventListener(
            "keydown",
            handleEscapeKey,
        );
    };
}