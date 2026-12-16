import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { registrationScript } from "../src/users/account-pages.js";

/** Executes the exact served script. Synthetic transport faults here are unit controls, not HTTP E2E evidence. */
function ui(fetcher: (url: string, options: { body: string; signal: AbortSignal }) => Promise<{ status: number }>, timers?: { setTimeout(callback: () => void, ms: number): unknown; clearTimeout(id: unknown): void }) {
  let submit: (event: { preventDefault(): void }) => Promise<void>;
  const button = { disabled: true, textContent: "Đăng ký" };
  const message = { textContent: "" };
  const success = { hidden: true, focus() {} };
  const form = {
    hidden: false,
    elements: { email: { value: "person@example.test" }, password: { value: "synthetic-pass-123" }, confirmPassword: { value: "synthetic-pass-123" } },
    querySelector: () => button,
    addEventListener: (_: string, listener: typeof submit) => { submit = listener; },
    setAttribute() {}, removeAttribute() {},
    reset() { for (const field of Object.values(this.elements)) field.value = ""; },
  };
  runInNewContext(registrationScript, { document: { querySelector: (selector: string) => selector === "#registration" ? form : selector === "#registration-message" ? message : success }, fetch: fetcher, AbortController, setTimeout: timers?.setTimeout ?? setTimeout, clearTimeout: timers?.clearTimeout ?? clearTimeout });
  return { form, button, message, success, submit: () => submit({ preventDefault() {} }) };
}

test("registration UI validates email, length and confirmation before any request", async () => {
  let requests = 0;
  const page = ui(async () => { requests++; return { status: 201 }; });
  page.form.elements.email.value = "invalid";
  await page.submit(); assert.match(page.message.textContent, /Email/);
  page.form.elements.email.value = "person@example.test";
  page.form.elements.password.value = "short";
  await page.submit(); assert.match(page.message.textContent, /8.*128/);
  page.form.elements.password.value = Array(130).join("x");
  await page.submit(); assert.match(page.message.textContent, /8.*128/);
  page.form.elements.password.value = page.form.elements.confirmPassword.value;
  page.form.elements.confirmPassword.value = "different";
  await page.submit(); assert.match(page.message.textContent, /không khớp/);
  assert.equal(requests, 0);
});

test("registration UI sends only API fields once, blocks duplicates, clears secrets and shows success without login", async () => {
  let requests = 0;
  let finish!: (value: { status: number }) => void;
  const page = ui(async (url, options) => {
    requests++; assert.equal(url, "/api/users/register");
    assert.deepEqual(Object.keys(JSON.parse(options.body)).sort(), ["email", "password"]);
    return new Promise(resolve => { finish = resolve; });
  });
  const first = page.submit();
  assert.equal(page.button.disabled, true);
  await page.submit(); assert.equal(requests, 1);
  finish({ status: 201 }); await first;
  assert.equal(page.success.hidden, false);
  assert.equal(page.form.hidden, true);
  assert.equal(page.form.elements.password.value, "");
  assert.equal(page.form.elements.confirmPassword.value, "");
});

for (const status of [400, 409, 500]) {
  test(`registration UI handles HTTP ${status} with fixed text and can be submitted again`, async () => {
    const page = ui(async () => ({ status }));
    await page.submit();
    assert.ok(page.message.textContent);
    assert.equal(page.message.textContent.includes("synthetic-pass"), false);
    assert.equal(page.success.hidden, true);
    assert.equal(page.button.disabled, false);
    assert.equal(page.form.elements.password.value, "");
  });
}

test("registration UI handles unavailable backend without exposing exception detail", async () => {
  const page = ui(async () => { throw new Error("synthetic-private-detail"); });
  await page.submit();
  assert.match(page.message.textContent, /Không thể kết nối/);
  assert.equal(page.message.textContent.includes("synthetic-private-detail"), false);
  assert.equal(page.button.disabled, false);
});

test("registration UI aborts an unresponsive request once and releases the submit guard", async () => {
  let timeout!: () => void;
  let requests = 0;
  const page = ui(async (_url, options) => {
    requests++;
    return new Promise((_resolve, reject) => options.signal.addEventListener("abort", () => reject(new Error("synthetic-timeout-detail")), { once: true }));
  }, { setTimeout(callback, ms) { assert.equal(ms, 15000); timeout = callback; return 1; }, clearTimeout() {} });
  const pending = page.submit();
  assert.equal(page.button.disabled, true);
  timeout();
  await pending;
  assert.equal(requests, 1);
  assert.equal(page.button.disabled, false);
  assert.equal(page.message.textContent.includes("synthetic-timeout-detail"), false);
  assert.equal(page.form.elements.password.value, "");
});
