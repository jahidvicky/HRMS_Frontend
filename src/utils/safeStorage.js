const memoryStorage = new Map();

export const safeStorage = {
    getItem(key) {
        try {
            return window.localStorage.getItem(key);
        } catch {
            return memoryStorage.get(key) ?? null;
        }
    },
    setItem(key, value) {
        const text = String(value);
        memoryStorage.set(key, text);
        try {
            window.localStorage.setItem(key, text);
        } catch {
            // Keep this value for the current page session when browser storage is blocked.
        }
    },
    removeItem(key) {
        memoryStorage.delete(key);
        try {
            window.localStorage.removeItem(key);
        } catch {
            // Continue with the in-memory state when browser storage is blocked.
        }
    },
};
