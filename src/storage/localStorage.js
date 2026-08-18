import { ApplicationState } from "../state/index.js";
import {
    APP_NAME,
} from "../config/appConfig.js";

export const STORAGE_KEY = "solaris-mission-queue";
export const STORAGE_BACKUP_KEY =
    `${STORAGE_KEY}-backup`;
export const STORAGE_RECOVERY_KEY =
    `${STORAGE_KEY}-recovery`;

function deserializeState(serializedData) {
    const parsedData = JSON.parse(serializedData);

    return ApplicationState.fromJSON(parsedData);
}

function preservePreviousData(
    previousData,
    nextData,
) {
    if (
        previousData === null ||
        previousData.trim() === "" ||
        previousData === nextData
    ) {
        return;
    }

    try {
        deserializeState(previousData);

        globalThis.localStorage.setItem(
            STORAGE_BACKUP_KEY,
            previousData,
        );
    } catch {
        const existingRecoveryData =
            globalThis.localStorage.getItem(
                STORAGE_RECOVERY_KEY,
            );

        if (existingRecoveryData === null) {
            globalThis.localStorage.setItem(
                STORAGE_RECOVERY_KEY,
                previousData,
            );
        }
    }
}

export function saveData(applicationState) {
    if (!(applicationState instanceof ApplicationState)) {
        throw new TypeError(
            "saveData() requires an ApplicationState instance.",
        );
    }

    try {
        const serializedData =
            JSON.stringify(applicationState);

        const previousData =
            globalThis.localStorage.getItem(
                STORAGE_KEY,
            );

        preservePreviousData(
            previousData,
            serializedData,
        );

        globalThis.localStorage.setItem(
            STORAGE_KEY,
            serializedData,
        );

        return true;
    } catch (error) {
        console.error(
            `${APP_NAME} could not save its data.`,
            error,
        );

        return false;
    }
}

export function loadData() {
    try {
        const savedData =
            globalThis.localStorage.getItem(STORAGE_KEY);

        if (
            savedData === null ||
            savedData.trim() === ""
        ) {
            return new ApplicationState();
        }

        return deserializeState(savedData);
    } catch (error) {
        try {
            const savedData =
                globalThis.localStorage.getItem(
                    STORAGE_KEY,
                );

            const existingRecoveryData =
                globalThis.localStorage.getItem(
                    STORAGE_RECOVERY_KEY,
                );

            if (
                savedData !== null &&
                savedData.trim() !== "" &&
                existingRecoveryData === null
            ) {
                globalThis.localStorage.setItem(
                    STORAGE_RECOVERY_KEY,
                    savedData,
                );
            }
        } catch (recoveryError) {
            console.error(
                `${APP_NAME} could not preserve its recovery data.`,
                recoveryError,
            );
        }

        console.warn(
            "Saved data could not be loaded. The original value was preserved and a clean in-memory state was created.",
            error,
        );

        return new ApplicationState();
    }
}

export function restoreBackupData() {
    const backupData =
        globalThis.localStorage.getItem(
            STORAGE_BACKUP_KEY,
        );

    if (
        backupData === null ||
        backupData.trim() === ""
    ) {
        return null;
    }

    const restoredState =
        deserializeState(backupData);

    globalThis.localStorage.setItem(
        STORAGE_KEY,
        backupData,
    );

    return restoredState;
}