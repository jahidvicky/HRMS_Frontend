import test from "node:test";
import assert from "node:assert/strict";
import { calendarDayKey, indiaDayKey } from "../src/utils/dayKey.js";

test("a moment belongs to its day in India, and the day changes at midnight there", () => {
    assert.equal(indiaDayKey("2026-12-23T18:29:59Z"), "2026-12-23");
    assert.equal(indiaDayKey("2026-12-23T18:30:00Z"), "2026-12-24");
    assert.equal(indiaDayKey("not a date"), "");
});

test("a picked calendar day keeps its own date", () => {
    assert.equal(calendarDayKey(new Date(2026, 0, 5)), "2026-01-05");
});
