import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { interactionScript } from "../src/interactions/form-navigation.js";

/** Unit controls execute the exact served script; synthetic responses are not HTTP E2E evidence. */
function ui(response: () => Promise<Response>) {
  let listener: (event: unknown) => Promise<void>;
  let requests = 0;
  let rendered = false;
  let failure: ElementStub | undefined;
  const navigations: string[] = [];
  const secrets = [{ value: "synthetic-input" }, { value: "synthetic-code" }];
  const buttons = [{ disabled: false }];
  class ElementStub {
    textContent = "";
    href = "";
    children: ElementStub[] = [];
    setAttribute() {}
    append(...nodes: ElementStub[]) { this.children.push(...nodes); }
  }
  class Form {
    action = "http://localhost:3000/interaction/synthetic-uid/login";
    querySelectorAll(selector: string) { return selector === "button" ? buttons : secrets; }
    replaceWith(node: ElementStub) { failure = node; }
  }
  const form = new Form();
  const main = { replaceWith() { rendered = true; } };
  runInNewContext(interactionScript, {
    HTMLFormElement: Form,
    FormData: class { *[Symbol.iterator]() { yield ["csrf", "synthetic-csrf"]; } },
    URL, URLSearchParams,
    document: {
      addEventListener(_type: string, callback: typeof listener) { listener = callback; },
      createElement() { return new ElementStub(); },
      querySelector() { return main; }, importNode(node: unknown) { return node; },
    },
    DOMParser: class { parseFromString(text: string) { return { querySelector: () => text.includes("<main>") ? main : null }; } },
    location: { origin: "http://localhost:3000", pathname: "/interaction/synthetic-uid", replace(url: string) { navigations.push(url); } },
    history: { replaceState() {} },
    fetch: async () => { requests++; return response(); },
  });
  const message = (node?: ElementStub): string => node ? node.textContent + node.children.map(child => message(child)).join(" ") : "";
  return {
    submit: () => listener({ target: form, preventDefault() {}, submitter: null }),
    inspect: () => ({ requests, rendered, navigations, message: message(failure), failure, secrets }),
  };
}

for (const [status, contentType, body, expected] of [
  [500, "application/json", '{"error":{"code":"INTERNAL_ERROR","message":"synthetic-private-detail"}}', /máy chủ/i],
  [500, "text/html", "<main>synthetic-private-detail</main>", /máy chủ/i],
  [403, "text/plain", "Forbidden", /bảo mật/i],
  [409, "text/plain", "Conflict", /đang được xử lý/i],
  [400, "text/plain", "Bad Request", /không hợp lệ/i],
] as const) {
  test(`interaction transport shows safe ${status} ${contentType} error without false expiry or retry`, async () => {
    const page = ui(async () => new Response(body, { status, headers: { "content-type": contentType } }));
    await page.submit();
    const state = page.inspect();
    assert.equal(state.requests, 1);
    assert.equal(state.navigations.length, 0);
    assert.match(state.message, expected);
    assert.equal(state.message.includes("synthetic-private-detail"), false);
    assert.equal(state.message.includes("Phiên đăng nhập đã kết thúc"), false);
    assert.equal(state.rendered, false);
    assert.ok(state.secrets.every(input => input.value === ""));
    assert.ok(state.failure?.children.some(node => node.href === "/interaction/synthetic-uid"));
  });
}

test("interaction network failure does not claim expiry, resubmit or expose exception", async () => {
  const page = ui(async () => { throw new Error("synthetic-private-detail"); });
  await page.submit();
  const state = page.inspect();
  assert.equal(state.requests, 1);
  assert.equal(state.navigations.length, 0);
  assert.match(state.message, /kết nối/i);
  assert.equal(state.message.includes("synthetic-private-detail"), false);
  assert.ok(state.secrets.every(input => input.value === ""));
});

for (const redirect of [undefined, "https://untrusted.example/auth/resume", "/not-auth"]) {
  test(`interaction rejects ${redirect === undefined ? "missing" : redirect.startsWith("https") ? "foreign" : "wrong-path"} redirect without navigation`, async () => {
    const page = ui(async () => Response.json({ redirect }));
    await page.submit();
    assert.equal(page.inspect().navigations.length, 0);
    assert.equal(page.inspect().requests, 1);
    assert.ok(page.inspect().failure);
  });
}

for (const status of [400, 401, 429]) {
  test(`interaction preserves trusted ${status} HTML recovery/login/limit page`, async () => {
    const page = ui(async () => new Response("<main>fixed page</main>", { status, headers: { "content-type": "text/html" } }));
    await page.submit();
    assert.equal(page.inspect().rendered, true);
    assert.equal(page.inspect().navigations.length, 0);
  });
}

test("interaction follows only successful same-origin auth completion", async () => {
  const page = ui(async () => Response.json({ redirect: "/auth/resume" }));
  await page.submit();
  assert.deepEqual(page.inspect().navigations, ["http://localhost:3000/auth/resume"]);
  assert.equal(page.inspect().requests, 1);
});
