import { ApplicationState } from "../state/index.js";

export const STORAGE_KEY = "solaris-mission-queue";

export function saveData(applicationState) {
    if (!(applicationState instanceof ApplicationState)) {
        throw new TypeError(
            "saveData() requires an ApplicationState instance.",
        );
    }

    try {
        globalThis.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(applicationState),
        );

        return true;
    } catch (error) {
        console.error(
            "Solaris Mission Queue could not save its data.",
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

        const parsedData = JSON.parse(savedData);

        return ApplicationState.fromJSON(parsedData);
    } catch (error) {
        console.warn(
            "Saved data could not be loaded. A clean state was created.",
            error,
        );

        return new ApplicationState();
    }
}