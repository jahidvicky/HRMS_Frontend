import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { canShowBrainBreak } from "../src/games/departmentQuest/access.js";
import { DEPARTMENT_QUESTS, getDepartmentTrack } from "../src/games/departmentQuest/questData.js";

const require = createRequire(import.meta.url);
const { DAILY_QUESTION_COUNT, HINTS_PER_DAY, poolForTrack, trackForUser, sessionForClient } = require("../../empBack/src/services/departmentQuiz.service.js");

test("employee department and designation select the correct department learning track", () => {
    assert.equal(getDepartmentTrack("Development", "React Developer"), DEPARTMENT_QUESTS.development);
    assert.equal(getDepartmentTrack("SEO", "SEO Analyst"), DEPARTMENT_QUESTS.seo);
    assert.equal(getDepartmentTrack("Sales", "Email Marketing Executive"), DEPARTMENT_QUESTS.email);
    assert.equal(getDepartmentTrack("Email Marketing", "Specialist"), DEPARTMENT_QUESTS.email);
    assert.equal(getDepartmentTrack("HR", "HR Executive"), null);
    assert.equal(trackForUser({ department: "Development" }), "development");
    assert.equal(trackForUser({ department: "SEO" }), "seo");
    assert.equal(trackForUser({ department: "Sales", designation: "Email Marketing Executive" }), "email");
    assert.equal(trackForUser({ department: "HR", designation: "HR Executive" }), null);
});

test("server question pools provide five-a-day capacity and unique bilingual question instances", () => {
    assert.equal(DAILY_QUESTION_COUNT, 5);
    assert.equal(HINTS_PER_DAY, 1);
    for (const track of ["development", "seo", "email"]) {
        const pool = poolForTrack(track);
        assert.equal(pool.length, 2560);
        assert.equal(new Set(pool.map((question) => question.questionId)).size, pool.length);
        assert.equal(new Set(pool.map((question) => question.prompt)).size, pool.length);
        assert.ok(pool.every((question) => question.promptHi && question.optionsHi.length === 4));

        // 366 days * 5 questions still fit in the rolling-year no-repeat pool.
        const used = new Set();
        for (let day = 0; day < 366; day += 1) {
            const today = pool.filter((question) => !used.has(question.questionId)).slice(0, DAILY_QUESTION_COUNT);
            assert.equal(today.length, DAILY_QUESTION_COUNT);
            today.forEach((question) => used.add(question.questionId));
        }
    }
});

test("quiz response hides answer keys until a question is resolved", () => {
    const question = {
        questionId: "dev-q1", prompt: "Question", promptHi: "प्रश्न", options: ["A", "B"], optionsHi: ["ए", "बी"],
        correctIndex: 1, clue: "clue", clueHi: "संकेत", explanation: "lesson", explanationHi: "सीख",
        status: "unanswered", answerIndex: null, isCorrect: null, hintRevealed: false,
    };
    const session = { _id: "session", track: "development", department: "Development", dateKey: "2026-12-14", score: 0, correctCount: 0, wrongCount: 0, revealedCount: 0, hintUsedCount: 0, solutionUsedCount: 0, helpUsedCount: 0, helpType: "", startedAt: null, completedAt: null, questions: [question] };
    let client = sessionForClient(session);
    assert.equal(client.questions[0].revealedAnswerIndex, null);
    assert.equal(Object.hasOwn(client.questions[0], "correctIndex"), false);
    question.hintRevealed = true;
    client = sessionForClient(session);
    assert.equal(client.questions[0].hint, "clue");
    assert.equal(client.questions[0].revealedAnswerIndex, null);
    question.status = "answered";
    question.answerIndex = 1;
    question.isCorrect = true;
    client = sessionForClient(session);
    assert.equal(client.questions[0].revealedAnswerIndex, 1);
});

test("quiz progress and daily help are persisted per authenticated employee", async () => {
    const [model, controller, routes, hook, modal, app] = await Promise.all([
        readFile(new URL("../../empBack/src/models/departmentQuiz.model.js", import.meta.url), "utf8"),
        readFile(new URL("../../empBack/src/controllers/departmentQuiz.controller.js", import.meta.url), "utf8"),
        readFile(new URL("../../empBack/src/routes/departmentQuiz.routes.js", import.meta.url), "utf8"),
        readFile(new URL("../src/games/departmentQuest/useDepartmentQuest.js", import.meta.url), "utf8"),
        readFile(new URL("../src/games/departmentQuest/DepartmentQuestModal.jsx", import.meta.url), "utf8"),
        readFile(new URL("../../empBack/src/app.js", import.meta.url), "utf8"),
    ]);
    assert.match(model, /unique:\s*true/);
    assert.match(model, /optimisticConcurrency:\s*true/);
    assert.match(controller, /user:\s*req\.user\._id/);
    assert.match(controller, /dateKey:\s*\{\s*\$gte:\s*cutoff/);
    assert.match(controller, /session\.helpUsedCount\s*>=\s*HINTS_PER_DAY/);
    assert.match(controller, /session\.hintUsedCount\s*\+=\s*1/);
    assert.match(controller, /session\.wrongCount\s*\+=\s*1/);
    assert.match(controller, /session\.correctCount\s*\+=\s*1/);
    assert.match(routes, /allowRoles\("employee",\s*"tl"\)/);
    assert.match(hook, /API\.get\("\/department-quest\/today"\)/);
    assert.match(hook, /API\.post\("\/department-quest\/answer"/);
    assert.match(hook, /API\.post\("\/department-quest\/hint"/);
    assert.match(hook, /API\.get\("\/department-quest\/progress"/);
    assert.match(hook, /session\.helpUsedCount\s*>=\s*1/);
    assert.match(modal, /Monthly report/);
    assert.match(modal, /Correct answers/);
    assert.match(modal, /Wrong answers/);
    assert.match(modal, /Hints used/);
    assert.match(app, /app\.use\("\/api\/department-quest", departmentQuizRoutes\)/);
});

test("only employees and team leaders see the lazy-loaded game on their dashboards", async () => {
    assert.equal(canShowBrainBreak({ role: "employee" }), true);
    assert.equal(canShowBrainBreak({ role: "tl" }), true);
    for (const role of ["hr", "hr manager", "manager", "admin", "superadmin", "unknown", undefined]) {
        assert.equal(canShowBrainBreak({ role }), false);
    }
    assert.equal(canShowBrainBreak(null), false);
    const [dashboard, tlDashboard, section, styles] = await Promise.all([
        readFile(new URL("../src/pages/employee/Dashboard.jsx", import.meta.url), "utf8"),
        readFile(new URL("../src/pages/teamLeader/Tldashboard.jsx", import.meta.url), "utf8"),
        readFile(new URL("../src/games/departmentQuest/BrainBreakSection.jsx", import.meta.url), "utf8"),
        readFile(new URL("../src/games/departmentQuest/departmentQuest.css", import.meta.url), "utf8"),
    ]);
    assert.match(dashboard, /canShowBrainBreak\(user\)/);
    assert.match(dashboard, /Today's Timeline/);
    for (const source of [dashboard, tlDashboard]) {
        assert.match(source, /lazy\(\(\) => import\("\.\.\/\.\.\/games\/departmentQuest\/BrainBreakSection"\)\)/);
        assert.match(source, /canShowBrainBreak\(user\) && \(/);
        assert.match(source, /<Suspense fallback=\{null\}>\s*<BrainBreakSection/);
    }
    assert.match(section, /lazy\(\(\) => import\("\.\/DepartmentQuestModal\.jsx"\)\)/);
    assert.match(styles, /prefers-reduced-motion:reduce/);
});
