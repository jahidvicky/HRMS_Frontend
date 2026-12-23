// The day a moment falls on in India, as "YYYY-MM-DD", whatever the device's time zone.
export const indiaDayKey = (value = new Date()) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
};

// "YYYY-MM-DD" for a day picked on a calendar (the calendar's own year, month and day).
export const calendarDayKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
