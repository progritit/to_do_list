export function createId(prefix) {
    if (typeof prefix !== "string" || prefix.trim() === "") {
        throw new TypeError("An ID prefix must be a non-empty string.");
    }

    const normalizedPrefix = prefix.trim();
    const uuid = globalThis.crypto?.randomUUID?.();

    if (uuid) {
        return `${normalizedPrefix}-${uuid}`;
    }

    const timestamp = Date.now();
    const randomPart = Math.random().toString(36).slice(2, 10);

    return `${normalizedPrefix}-${timestamp}-${randomPart}`;
}