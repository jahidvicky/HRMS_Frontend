import { safeStorage } from "../utils/safeStorage.js";

// Which celebrations this person has already watched on this device.
const KEEP = 20;
const storageKey = (userId) => `celebrations-seen:${userId}`;

const read = (userId) => {
    try {
        const saved = JSON.parse(safeStorage.getItem(storageKey(userId)) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
};

export const hasSeen = (userId, id) => read(userId).includes(id);

export const markSeen = (userId, id) => {
    const seen = read(userId);
    if (seen.includes(id)) return;
    safeStorage.setItem(storageKey(userId), JSON.stringify([...seen, id].slice(-KEEP)));
};
