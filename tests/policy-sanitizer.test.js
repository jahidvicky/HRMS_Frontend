import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>");
globalThis.window = dom.window;
globalThis.document = dom.window.document;
const { sanitizePolicyHtml } = await import("../src/utils/policyHtml.js");

test("policy HTML sanitizer removes script, event handlers, and dangerous links", () => {
    const html = '<p onclick="alert(1)">Hello</p><script>alert(2)</script><a href="javascript:alert(3)">click</a><img src=x onerror="alert(4)">';
    const clean = sanitizePolicyHtml(html);
    assert.doesNotMatch(clean, /<script|onclick|onerror|javascript:/i);
    assert.match(clean, /<p>Hello<\/p>/);
});

test("policy sanitizer keeps allowed formatting", () => {
    const clean = sanitizePolicyHtml("<h2>Policy</h2><ul><li><strong>Be safe</strong></li></ul>");
    assert.match(clean, /<h2>Policy<\/h2>/);
    assert.match(clean, /<strong>Be safe<\/strong>/);
});
