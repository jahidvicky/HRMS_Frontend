import { indiaDayKey } from "../utils/dayKey.js";

// Which festival a holiday is, and which day its celebration shows on.
// Days are "YYYY-MM-DD" strings in India time.

// Spellings HR may type in Holiday Management.
const FESTIVALS = [
    { key: "christmas", match: /\b(ch?ri?st?mas+|x-?\s?mas)\b/ },
    { key: "holi", match: /\b(holi|holika|dhulandi|dhuleti|dhulivandan|rang\s?panchami)\b/ },
    { key: "diwali", match: /\b(d(i|ee)(p|w|v)a?(w|v)?a?li|dhan\s?teras|govardhan|bha(i|iya|u|ubeej)\s?(dooj|duj|beej)?|la(x|ksh)mi\s?(puja|pooja|poojan|pujan))\b/ },
    { key: "newyear", match: /\bnew\s?year/, except: /\b(gujarati|hindu|parsi|tamil|telugu|marathi|islamic|bengali|chinese|punjabi|vikram|regional)\s+new\s?year/ },
    { key: "rakhi", match: /\b(ra[kh]*sha\s?bandhan|rakhi)\b/ },
    { key: "dussehra", match: /\b(d[ua]s+h?[ae]h?[ae]?ra+h?|vijay\s?a?\s?dash?a?mi)\b/, except: /\bganga\s+d/ },
    { key: "independence", match: /\b(independ[ae]n[cs]e|swatantrata|15(th)?\s?aug)/ },
    { key: "republic", match: /\b(republic\s?day|gantantra|26(th)?\s?jan)/ },
];

// Days of mourning or remembrance never get a celebration.
const SOLEMN = /\b(muh?ar+am|ashura|good\s?friday|martyr'?s?|shaheed|shahid|condolence|mourning|death|demise|punyatithi|gandhi\s?jayanti|all\s?souls)/;

export const festivalKeys = (name = "") => {
    const text = String(name).toLowerCase();
    return FESTIVALS
        .filter(({ match, except }) => match.test(text) && !except?.test(text))
        .map(({ key }) => key);
};

// "none": a solemn day. "on"/"off": HR's switch, or by default on only for festivals we recognise.
export const celebrationState = ({ name, celebration } = {}) => {
    if (SOLEMN.test(String(name || "").toLowerCase())) return "none";
    if (typeof celebration === "boolean") return celebration ? "on" : "off";
    return festivalKeys(name).length ? "on" : "off";
};

export const addDays = (day, count) => {
    const date = new Date(`${day}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + count);
    return date.toISOString().slice(0, 10);
};

const isWeekend = (day) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

const withDays = (holidays) => (holidays || [])
    .map((holiday) => ({ ...holiday, day: indiaDayKey(holiday.date) }))
    .filter((holiday) => holiday.day);

export const isOffDay = (day, holidays) =>
    isWeekend(day) || withDays(holidays).some((holiday) => holiday.day === day);

// The last working day before a day off.
export const workingDayBefore = (day, holidays) => {
    const closed = new Set(withDays(holidays).map((holiday) => holiday.day));
    let candidate = addDays(day, -1);
    while (isWeekend(candidate) || closed.has(candidate)) candidate = addDays(candidate, -1);
    return candidate;
};

// New Year's Eve greets the year that is about to start.
const greetingYear = (key, day) => {
    const year = Number(day.slice(0, 4));
    return key === "newyear" && day.slice(5, 7) === "12" ? year + 1 : year;
};

const slug = (name) => String(name).trim().toLowerCase().replace(/\s+/g, "-");

const toItems = (holiday) => {
    const keys = festivalKeys(holiday.name);
    if (!keys.length) return [{ id: `other:${slug(holiday.name)}:${holiday.day.slice(0, 4)}`, key: "other", name: holiday.name, day: holiday.day }];
    return keys.map((key) => {
        const year = greetingYear(key, holiday.day);
        return { id: `${key}:${year}`, key, name: holiday.name, day: holiday.day, year };
    });
};

// What HR's Preview button plays for one holiday, whatever the switch says.
export const previewItems = (holiday) => {
    const [dated] = withDays([holiday]);
    return dated ? toItems(dated).map((item) => ({ ...item, today: false })) : [];
};

// Festivals to show on `today`: from the last working day before the holiday until the
// holiday itself. Holidays joined by days off are one break and share one celebration day.
export const festivalItems = (today, holidays) => {
    const dated = withDays(holidays).sort((a, b) => a.day.localeCompare(b.day));
    const breaks = new Map();
    dated.filter((holiday) => celebrationState(holiday) === "on").forEach((holiday) => {
        const showOn = workingDayBefore(holiday.day, dated);
        breaks.set(showOn, [...(breaks.get(showOn) || []), ...toItems(holiday)]);
    });

    const due = [];
    breaks.forEach((items, showOn) => {
        const named = items.filter((item) => item.key !== "other");
        // "Diwali", "Diwali holiday 2": a festival plays once per break, and it also
        // covers the unnamed extra days around it.
        const byId = new Map();
        (named.length ? named : items.slice(0, 1)).forEach((item) => {
            const last = byId.get(item.id);
            byId.set(item.id, { ...(last || item), until: item.day });
        });
        byId.forEach((item) => {
            if (today >= showOn && today <= item.until) due.push({ ...item, today: today >= item.day });
        });
    });
    return due;
};

const annualDay = (monthDay, year) => {
    const leap = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
    return `${year}-${monthDay === "02-29" && !leap ? "02-28" : monthDay}`;
};

// The person's own birthday and work anniversary: on the day, or on the working day before
// when the day itself is a holiday or weekend.
export const personalItems = (today, holidays, user) => {
    const year = Number(today.slice(0, 4));
    const events = [
        { key: "birthday", from: indiaDayKey(user?.dob || NaN) },
        { key: "anniversary", from: indiaDayKey(user?.joiningDate || NaN) },
    ];
    return events.filter(({ from }) => from).flatMap(({ key, from }) => [year, year + 1].flatMap((eventYear) => {
        const day = annualDay(from.slice(5), eventYear);
        const years = eventYear - Number(from.slice(0, 4));
        if (years < 1) return [];
        const showOn = isOffDay(day, holidays) ? workingDayBefore(day, holidays) : day;
        if (today < showOn || today > day) return [];
        return [{ id: `${key}:${eventYear}`, key, day, years, person: user.name, today: today === day }];
    }));
};

export const celebrationsFor = (today, holidays, user) =>
    [...festivalItems(today, holidays), ...personalItems(today, holidays, user)];
