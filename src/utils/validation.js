export function validateRequiredString(value, fieldName) {
    if (typeof value !== "string") {
        throw new TypeError(`${fieldName} must be a string.`);
    }

    const normalizedValue = value.trim();

    if (normalizedValue === "") {
        throw new RangeError(`${fieldName} cannot be empty.`);
    }

    return normalizedValue;
}

export function validateOptionalString(value, fieldName) {
    if (typeof value !== "string") {
        throw new TypeError(`${fieldName} must be a string.`);
    }

    return value.trim();
}

export function validateChoice(value, allowedValues, fieldName) {
    if (!allowedValues.includes(value)) {
        throw new RangeError(
            `${fieldName} must be one of: ${allowedValues.join(", ")}.`,
        );
    }

    return value;
}

export function validateDateString(value) {
    const normalizedValue = validateOptionalString(value, "Due date");

    if (normalizedValue === "") {
        return "";
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(normalizedValue)) {
        throw new RangeError("Due date must use the YYYY-MM-DD format.");
    }

    const [year, month, day] = normalizedValue.split("-").map(Number);
    const parsedDate = new Date(`${normalizedValue}T00:00:00`);

    const isRealDate =
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.getFullYear() === year &&
        parsedDate.getMonth() === month - 1 &&
        parsedDate.getDate() === day;

    if (!isRealDate) {
        throw new RangeError("Due date must be a valid calendar date.");
    }

    return normalizedValue;
}

export function validateObject(value, objectName) {
    const isObject =
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value);

    if (!isObject) {
        throw new TypeError(`${objectName} must be an object.`);
    }

    return value;
}