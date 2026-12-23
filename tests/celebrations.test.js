import test from "node:test";
import assert from "node:assert/strict";
import { celebrationState, celebrationsFor, festivalItems, festivalKeys, isOffDay, personalItems, previewItems, workingDayBefore } from "../src/celebrations/festivals.js";

// Holidays are stored as midnight in India.
const on = (day, name, extra = {}) => ({ date: new Date(`${day}T00:00:00+05:30`).toISOString(), name, ...extra });
const ids = (items) => items.map((item) => item.id);

test("festivals are recognised in the spellings HR may use", () => {
    const spellings = {
        christmas: ["Christmas", "Merry Christmas", "Christmas Day", "X-mas", "Xmas", "Cristmas", "Chrismas"],
        holi: ["Holi", "Holika Dahan", "Dhulandi", "Rang Panchami"],
        diwali: ["Diwali", "Deepawali", "Deepavali", "Dipawali", "Divali", "Dhanteras", "Bhai Dooj", "Govardhan Puja", "Laxmi Pujan"],
        newyear: ["New Year", "New Year's Day", "Happy new year 2027"],
        rakhi: ["Raksha Bandhan", "Rakshabandhan", "rakhshabandhan", "Rakhi"],
        dussehra: ["Dussehra", "Dushehara", "dushehra", "Dasara", "Dasehra", "Dashahara", "Dushera", "Vijayadashami", "Vijaya Dashami"],
        independence: ["Independence Day", "Independance day", "15 August"],
        republic: ["Republic Day", "26 January"],
    };
    Object.entries(spellings).forEach(([key, names]) => names.forEach((name) =>
        assert.deepEqual(festivalKeys(name), [key], name)));
    assert.deepEqual(festivalKeys("Diwali / New Year"), ["diwali", "newyear"]);
    ["Holiday", "Company holiday", "Gujarati New Year", "Ganga Dussehra", "Eid", "Team Offsite", "Bhagat Singh Jayanti"].forEach((name) =>
        assert.deepEqual(festivalKeys(name), [], name));
});

test("HR's switch wins, unknown holidays start off, solemn days never celebrate", () => {
    assert.equal(celebrationState({ name: "Christmas" }), "on");
    assert.equal(celebrationState({ name: "Christmas", celebration: false }), "off");
    assert.equal(celebrationState({ name: "Election Day" }), "off");
    assert.equal(celebrationState({ name: "Foundation Day", celebration: true }), "on");
    assert.equal(celebrationState({ name: "Good Friday", celebration: true }), "none");
    assert.equal(celebrationState({ name: "Muharram" }), "none");
});

test("Christmas 2026 shows on Thursday 24, or on 23 when 24 is also a holiday", () => {
    const christmas = [on("2026-12-25", "Christmas")];
    assert.deepEqual(ids(festivalItems("2026-12-23", christmas)), []);
    assert.deepEqual(ids(festivalItems("2026-12-24", christmas)), ["christmas:2026"]);
    // someone absent on the 24th still sees it on the 25th, and not after
    assert.deepEqual(ids(festivalItems("2026-12-25", christmas)), ["christmas:2026"]);
    assert.deepEqual(ids(festivalItems("2026-12-26", christmas)), []);

    const both = [on("2026-12-24", "Company holiday"), ...christmas];
    assert.deepEqual(ids(festivalItems("2026-12-22", both)), []);
    assert.deepEqual(ids(festivalItems("2026-12-23", both)), ["christmas:2026"]);
});

test("a festival after a weekend shows on Friday", () => {
    assert.equal(workingDayBefore("2026-01-26", [on("2026-01-26", "Republic Day")]), "2026-01-23");
    assert.equal(isOffDay("2026-01-24", []), true);
});

test("a break of several days shows once, before the first day", () => {
    const diwali = [on("2026-11-09", "Diwali"), on("2026-11-10", "Diwali holiday"), on("2026-11-11", "Bhai Dooj"), on("2026-11-12", "Extra day")];
    assert.equal(workingDayBefore("2026-11-09", diwali), "2026-11-06");
    assert.deepEqual(ids(festivalItems("2026-11-06", diwali)), ["diwali:2026"]);
    assert.deepEqual(ids(festivalItems("2026-11-11", diwali)), ["diwali:2026"]);
    assert.deepEqual(ids(festivalItems("2026-11-12", diwali)), []);
});

test("two festivals on one celebration day play one after the other", () => {
    const pair = [on("2026-12-31", "Christmas party"), on("2027-01-01", "New Year")];
    assert.deepEqual(ids(festivalItems("2026-12-30", pair)), ["christmas:2026", "newyear:2027"]);
    assert.deepEqual(ids(previewItems(on("2026-12-31", "New Year's Eve"))), ["newyear:2027"]);
});

test("switched-off holidays do not show but still count as days off", () => {
    const holidays = [on("2026-12-24", "Office closed"), on("2026-12-25", "Christmas", { celebration: false })];
    assert.deepEqual(festivalItems("2026-12-23", holidays), []);
    assert.equal(workingDayBefore("2026-12-26", holidays), "2026-12-23");
});

test("birthdays and anniversaries show on the day, or early when the day is off", () => {
    const user = { name: "Asha", dob: "1995-12-25T00:00:00.000Z", joiningDate: "2023-12-23T06:30:00.000Z" };
    const holidays = [on("2026-12-25", "Christmas")];
    assert.deepEqual(personalItems("2026-12-23", holidays, user), [
        { id: "anniversary:2026", key: "anniversary", day: "2026-12-23", years: 3, person: "Asha", today: true },
    ]);
    const eve = celebrationsFor("2026-12-24", holidays, user);
    assert.deepEqual(ids(eve), ["christmas:2026", "birthday:2026"]);
    assert.equal(eve[1].today, false);
});

test("personal days handle new year, leap day, the joining day itself and missing dates", () => {
    const newYear = [on("2027-01-01", "New Year")];
    assert.deepEqual(ids(personalItems("2026-12-31", newYear, { name: "A", dob: "1990-01-01T00:00:00Z" })), ["birthday:2027"]);
    assert.deepEqual(ids(personalItems("2027-02-26", [], { name: "A", dob: "1996-02-29T00:00:00Z" })), ["birthday:2027"]);
    assert.deepEqual(personalItems("2026-12-23", [], { name: "A", joiningDate: "2026-12-23T00:00:00Z", dob: null }), []);
});
