import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { connect } from 'node:net';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const browserPath = process.env.M3_CHROME_PATH ?? '/usr/bin/google-chrome';
const clientRoot = resolve(import.meta.dirname, '../../client-demo');
const clientOrigin = 'http://localhost:5173';
const previous = {
  MFA_MOCK_ENABLED: process.env.MFA_MOCK_ENABLED,
  MFA_DEMO_CODE_ENABLED: process.env.MFA_DEMO_CODE_ENABLED,
  MFA_CODE_PEPPER: process.env.MFA_CODE_PEPPER,
};
process.env.MFA_MOCK_ENABLED = 'true';
process.env.MFA_DEMO_CODE_ENABLED = 'true';
process.env.MFA_CODE_PEPPER = randomBytes(32).toString('hex');
let context;
let vite;
let chrome;
let browser;
let profileDir;

// True when something already accepts TCP connections on the port (IPv4 or IPv6 loopback).
// The script never stops such a process: it only reports the conflict.
async function portInUse(port) {
  const attempt = host => new Promise(resolveAttempt => {
    const socket = connect({ port, host });
    const done = result => { socket.destroy(); resolveAttempt(result); };
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
    socket.setTimeout(1000, () => done(false));
  });
  return (await attempt('127.0.0.1')) || (await attempt('::1'));
}

async function waitUntil(check, label, timeoutMs = 30000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const value = await check();
      if (value) return value;
    } catch { /* navigation can destroy the current JavaScript context */ }
    await delay(100);
  }
  throw new Error(`M3 browser E2E timed out: ${label}`);
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 0;
    this.waiters = new Map();
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (!message.id) return;
      const waiter = this.waiters.get(message.id);
      if (!waiter) return;
      this.waiters.delete(message.id);
      if (message.error) waiter.reject(new Error('Chrome DevTools command failed'));
      else waiter.resolve(message.result);
    });
  }
  command(method, params = {}) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.waiters.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const response = await this.command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error('Browser expression failed');
    return response.result?.value;
  }
  close() { this.ws.close(); }
}

async function startBrowser() {
  profileDir = await mkdtemp(join(tmpdir(), 'app04-m3-chrome-'));
  chrome = spawn(browserPath, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu',
    '--remote-allow-origins=*', '--remote-debugging-port=0', `--user-data-dir=${profileDir}`,
    'about:blank',
  ], { stdio: 'ignore' });
  const port = await waitUntil(async () => {
    const content = await readFile(join(profileDir, 'DevToolsActivePort'), 'utf8');
    return Number(content.split('\n')[0]);
  }, 'Chrome debugging endpoint');
  const target = await waitUntil(async () => {
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    return pages.find(page => page.type === 'page')?.webSocketDebuggerUrl;
  }, 'Chrome page target');
  const ws = new WebSocket(target);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  browser = new Cdp(ws);
  await browser.command('Page.enable');
  // Record bfcache restores (pageshow.persisted) so the run reports whether Back/Forward restored
  // React pages from bfcache or loaded them again; the count is printed, never page content.
  await browser.command('Page.addScriptToEvaluateOnNewDocument', {
    source: "addEventListener('pageshow', e => { if (e.persisted) sessionStorage.setItem('m3.e2e.bfcache', String(Number(sessionStorage.getItem('m3.e2e.bfcache') ?? 0) + 1)); });",
  });
  await browser.command('Runtime.enable');
  return browser;
}

async function run() {
  // Resolve emitted files at runtime. A static import would make tsc include
  // dist/ as source input because this repository compiles scripts/*.mjs.
  const helpersUrl = new URL('../dist/test/helpers.js', import.meta.url);
  const authUrl = new URL('../dist/src/users/authentication.js', import.meta.url);
  const { createIntegrationTestContext } = await import(helpersUrl.href);
  const { authenticateUser } = await import(authUrl.href);
  context = await createIntegrationTestContext(authenticateUser);
  const email = context.fixtures.email();
  const password = `M3-browser-${randomBytes(12).toString('hex')}`;
  const registered = await context.fixtures.track(() => fetch(`${context.baseUrl}/api/users/register`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }));
  if (registered.status !== 201) throw new Error('Browser fixture registration failed');
  const { user } = await registered.json();
  // An HTTP 200 on :5173 would not prove it is the Vite started below (a stale dev server could answer),
  // so refuse to start when the port is taken and later require our own child to be alive.
  if (await portInUse(5173)) {
    throw new Error('M3 browser E2E environment conflict: port 5173 is already in use by another process. Stop that process yourself (for example a running `npm run dev` in client-demo) and rerun; this script does not stop processes it did not start.');
  }
  vite = spawn(process.execPath, [join(clientRoot, 'node_modules/vite/bin/vite.js'), '--host', 'localhost', '--port', '5173', '--strictPort'], {
    cwd: clientRoot, stdio: 'ignore', env: {
      ...process.env,
      VITE_OIDC_AUTHORITY: context.baseUrl,
      VITE_OIDC_CLIENT_ID: 'app04-react-demo',
      VITE_OIDC_REDIRECT_URI: `${clientOrigin}/callback`,
      VITE_OIDC_POST_LOGOUT_REDIRECT_URI: `${clientOrigin}/`,
      VITE_OIDC_SCOPE: 'openid profile email api:read offline_access',
      VITE_API_RESOURCE: `${context.baseUrl}/api`,
    },
  });
  let viteExit;
  vite.once('exit', (code, signal) => { viteExit = `code=${code};signal=${signal ?? 'none'}`; });
  // waitUntil swallows errors thrown by its check, so a dead child ends the wait and is reported after it.
  await waitUntil(async () => Boolean(viteExit) || (await fetch(clientOrigin)).status === 200, 'React Vite server');
  if (viteExit) throw new Error(`M3 browser E2E environment failure: the Vite child exited (${viteExit}) before it was confirmed ready; any HTTP answer on :5173 came from another process (port conflict).`);
  const tab = await startBrowser();
  const apiResource = `${context.baseUrl}/api`;
  // Tokens are read from the React session store only to compare and replay them here; never print them.
  const storedTokens = () => tab.evaluate(`(() => {
    for (const key of Object.keys(sessionStorage)) {
      if (!key.startsWith('oidc.user:')) continue;
      try {
        const value = JSON.parse(sessionStorage.getItem(key));
        return { accessToken: value.access_token ?? null, refreshToken: value.refresh_token ?? null };
      } catch {}
    }
    return null;
  })()`);
  // Only the stored expiry is moved: the Access Token itself stays valid at the API, so a reload must
  // take the client's own "expired before the call" path and use the Refresh Token at the real Provider.
  const forceAccessTokenExpiry = () => tab.evaluate(`(() => {
    for (const key of Object.keys(sessionStorage)) {
      if (!key.startsWith('oidc.user:')) continue;
      const value = JSON.parse(sessionStorage.getItem(key));
      value.expires_at = Math.floor(Date.now() / 1000) - 60;
      sessionStorage.setItem(key, JSON.stringify(value));
      return true;
    }
    return false;
  })()`);
  const hasProtectedData = () => tab.evaluate("Boolean(document.querySelector('[data-testid=api-sub]'))");
  const loginEnabled = "[...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Login' && !b.disabled)";
  // The old document still shows the old state; wait for the marker to disappear before trusting the DOM.
  async function reloadAndWait(check, label) {
    await tab.evaluate('window.__m3BeforeReload = true');
    await tab.command('Page.reload', { ignoreCache: true });
    await waitUntil(() => tab.evaluate(`!window.__m3BeforeReload && (${check})`), label, 45000);
  }
  async function apiStatus(token) {
    const response = await fetch(`${context.baseUrl}/api/protected/profile`, { headers: { authorization: `Bearer ${token}` } });
    return response.status;
  }
  async function refreshAtProvider(refreshToken) {
    const response = await fetch(`${context.baseUrl}/token`, {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', client_id: 'app04-react-demo', refresh_token: refreshToken, resource: apiResource }),
    });
    const body = await response.json().catch(() => ({}));
    return `${response.status} ${body.error ?? ''}`.trim();
  }
  // expect: 'password' (no Provider session: password + MFA required) or 'consent' (Provider session
  // still alive, e.g. after "No, stay signed in": the Provider skips password/MFA, prompt=consent stays).
  async function loginThroughProvider(expect = 'password') {
    await tab.command('Page.navigate', { url: clientOrigin });
    // Vite can reload the page once after re-optimizing dependencies for a new environment, which
    // drops a click made just before (seen on Windows: fresh document, no request to the Provider).
    // Click again, at most every 3 s, until the Provider login form (or consent) is reached.
    let lastClick = 0;
    const landed = await waitUntil(async () => {
      if (await tab.evaluate("Boolean(document.querySelector('input[name=email]'))")) return 'password';
      if (await tab.evaluate("Boolean(document.querySelector('button[name=allow][value=yes]'))")) return 'consent';
      if (Date.now() - lastClick > 3000 && await tab.evaluate(loginEnabled)) {
        lastClick = Date.now();
        await tab.evaluate("[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Login')?.click()");
      }
      return false;
    }, 'Provider login form', 45000);
    if (landed !== expect) throw new Error(`Login reached ${landed}, expected ${expect}`);
    if (landed === 'password') await passwordAndMfa();
    return consentAndProfile();
  }
  async function passwordAndMfa() {
    await tab.evaluate(`document.querySelector('input[name=email]').value = ${JSON.stringify(email)}; document.querySelector('input[name=password]').value = ${JSON.stringify(password)}; document.querySelector('form').requestSubmit()`);
    const demoCode = await waitUntil(() => tab.evaluate("document.querySelector('aside code')?.textContent"), 'mock MFA challenge');
    const prematureCode = await tab.evaluate("new URL(location.href).searchParams.has('code')");
    if (prematureCode) throw new Error('Password bypassed MFA');
    await tab.evaluate(`document.querySelector('input[name=code]').value = ${JSON.stringify(demoCode)}; document.querySelector('form').requestSubmit()`);
  }
  async function consentAndProfile() {
    await waitUntil(() => tab.evaluate("Boolean(document.querySelector('button[name=allow][value=yes]'))"), 'Provider consent');
    await tab.evaluate("document.querySelector('button[name=allow][value=yes]').click()");
    const profileSub = await waitUntil(() => tab.evaluate("document.querySelector('[data-testid=api-sub]')?.textContent"), 'protected API profile', 45000);
    if (profileSub !== user.id) throw new Error('Browser profile subject mismatch');
    const tokens = await storedTokens();
    if (!tokens?.accessToken || !tokens.refreshToken) throw new Error('Browser did not retain the API Access Token and Refresh Token');
    return tokens;
  }

  const revokeWarning = "document.body?.innerText.includes('Token revocation failed')";
  // Logout from the dashboard and answer the Provider confirmation ('yes' = also end the Provider session).
  async function logoutAndConfirm(choice) {
    await tab.evaluate("[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Logout')?.click()");
    await waitUntil(() => tab.evaluate("Boolean(document.getElementById('op.logoutForm'))"), 'Provider logout confirmation');
    await clickLogoutChoice(choice);
    await waitUntil(() => tab.evaluate("document.body?.innerText.includes('You are logged out')"), 'React logout return', 45000);
  }
  async function clickLogoutChoice(choice) {
    const button = choice === 'yes'
      ? "document.querySelector('button[name=logout][value=yes]')"
      : "[...document.querySelectorAll('button[form=\"op.logoutForm\"]')].find(b => !b.name)";
    if (!await tab.evaluate(`Boolean(${button})`)) throw new Error(`Provider logout choice ${choice} not found`);
    await tab.evaluate(`${button}.click()`);
  }
  // Wherever Back/Forward lands, the React origin must hold no protected data and no tokens. Pages of the
  // Provider origin cannot read the React sessionStorage; they are checked for protected data only.
  // Only fixed labels, origins and paths are recorded, never page text, query strings or tokens.
  const providerErrors = new Set();
  const history = { stops: 0, providerStops: 0, clientStops: 0, paths: new Set() };
  async function assertSafeHere(label) {
    const here = await waitUntil(() => tab.evaluate(`document.readyState === 'complete' && ({
      origin: location.origin, path: location.pathname, text: document.body?.innerText ?? '' })`), `${label}: page settled`, 45000);
    if (await hasProtectedData()) throw new Error(`${label}: protected data rendered`);
    if (here.origin === clientOrigin && await storedTokens()) throw new Error(`${label}: tokens restored`);
    if (here.origin !== clientOrigin) {
      // Classify Provider error pages by a fixed kind; the page text itself is never printed.
      const kind = /could not find logout details/i.test(here.text) ? 'logout-details'
        : /xsrf token invalid/i.test(here.text) ? 'xsrf'
          : /"error":\s*\{/.test(here.text) ? `json-error ${here.path.replace(/\/interaction\/[^/]+/, '/interaction/:uid')}`
            : /oops! something went wrong/i.test(here.text) ? 'provider-error' : null;
      if (kind) providerErrors.add(`${label} [${kind}]`);
    }
    history.stops++;
    if (here.origin === clientOrigin) history.clientStops++; else history.providerStops++;
    history.paths.add(here.origin === clientOrigin ? `client${here.path}` : `provider${here.path.replace(/\/interaction\/[^/]+/, '/interaction/:uid')}`);
    return here;
  }
  const historyIndex = async () => (await tab.command('Page.getNavigationHistory')).currentIndex;
  // Each step must really move in the session history (CDP evaluate has no user gesture; a skipped
  // entry or a no-op would otherwise let every check run on the same logged-out page).
  async function walkHistory(steps, label) {
    for (const [index, step] of steps.entries()) {
      const before = await historyIndex();
      await tab.evaluate(`history.${step}()`).catch(() => {});
      await waitUntil(async () => (await historyIndex()) !== before, `${label} #${index + 1} ${step}: history moved`, 15000);
      await delay(1000);
      await assertSafeHere(`${label} #${index + 1} ${step}`);
    }
  }
  // Back to the first /interaction/:uid entry of the latest login (password form after a full logout,
  // consent when the Provider session was kept), then Forward to the end.
  async function walkWholeLogin(label) {
    const { currentIndex, entries } = await tab.command('Page.getNavigationHistory');
    const isLogin = entry => entry.url.startsWith('http') && new URL(entry.url).origin !== clientOrigin
      && new URL(entry.url).pathname.startsWith('/interaction/');
    let i = currentIndex;
    while (i > 0 && !isLogin(entries[i])) i--;     // skip post-logout, /session/end and dashboard entries
    while (i > 0 && isLogin(entries[i - 1])) i--;  // first page of the latest login (password form)
    const backSteps = currentIndex - i;
    if (backSteps < 3) throw new Error(`${label}: history too short to reach the Provider login (${backSteps})`);
    const providerBefore = history.providerStops;
    await walkHistory(Array(backSteps).fill('back'), `${label} back`);
    if ((await historyIndex()) !== i) throw new Error(`${label}: did not reach the Provider login entry`);
    if (history.providerStops === providerBefore) throw new Error(`${label}: no Provider page visited`);
    await walkHistory(Array(backSteps).fill('forward'), `${label} forward`);
  }
  // Rapid Back/Forward without waiting, as a user clicking repeatedly; then let the browser settle.
  async function burstHistory(steps) {
    const before = await historyIndex();
    let moved = false;
    for (const step of steps) {
      await tab.evaluate(`history.${step}()`).catch(() => {});
      await delay(150);
      if ((await historyIndex().catch(() => before)) !== before) moved = true;
    }
    await delay(3000);
    if (!moved && (await historyIndex()) === before) throw new Error('burst: history never moved');
    await assertSafeHere('burst');
  }

  // 1. password → MFA → consent → callback → Protected API.
  const first = await loginThroughProvider();

  // 2. C4 refresh success: reload with an expired stored AT re-verifies the ID Token, refreshes at the
  //    Provider (rotation) and loads the API again with the new AT.
  if (!await forceAccessTokenExpiry()) throw new Error('No stored session to expire');
  await reloadAndWait("Boolean(document.querySelector('[data-testid=api-sub]'))", 'protected API after refresh');
  if (await tab.evaluate("document.querySelector('[data-testid=api-sub]').textContent") !== user.id) throw new Error('Refreshed profile subject mismatch');
  const second = await storedTokens();
  if (!second?.accessToken || !second.refreshToken) throw new Error('Refresh did not store new tokens');
  if (second.accessToken === first.accessToken) throw new Error('Refresh did not issue a new Access Token');
  if (second.refreshToken === first.refreshToken) throw new Error('Refresh Token was not rotated');
  if (await apiStatus(second.accessToken) !== 200) throw new Error('Refreshed Access Token rejected by the API');

  // 3. C5 RP logout: revoke + Provider confirmation, back on the React app with no protected data.
  await logoutAndConfirm('yes');
  if (await hasProtectedData()) throw new Error('Protected data remained after logout');
  // The Provider answers revocation with 200 + empty text/plain; that is a success (RFC 7009).
  if (await tab.evaluate(revokeWarning)) throw new Error('Successful revocation reported as failed');
  // The navigation entry keeps the URL the Provider redirected to; only booleans leave the page.
  const logoutReturn = await tab.evaluate(`(() => {
    const entry = new URL(performance.getEntriesByType('navigation')[0].name);
    return { origin: entry.origin === location.origin, path: entry.pathname, state: entry.searchParams.has('state'), cleaned: location.search === '' };
  })()`);
  if (!logoutReturn.origin || logoutReturn.path !== '/' || !logoutReturn.state) throw new Error('Provider did not echo state to the post-logout redirect URI');
  if (!logoutReturn.cleaned) throw new Error('Post-logout query was not removed from the address bar');
  if (await storedTokens()) throw new Error('Tokens remained in sessionStorage after logout');
  if (await apiStatus(second.accessToken) !== 401) throw new Error('Refreshed Access Token still accessed API after logout');
  if (await apiStatus(first.accessToken) !== 401) throw new Error('First Access Token still accessed API after logout');
  if (await refreshAtProvider(second.refreshToken) !== '400 invalid_grant') throw new Error('Rotated Refresh Token still usable after logout');
  if (await refreshAtProvider(first.refreshToken) !== '400 invalid_grant') throw new Error('Pre-rotation Refresh Token still usable');

  // 4. Reload after logout: no session is restored and no protected data is rendered.
  await reloadAndWait(loginEnabled, 'Login after reload');
  if (await hasProtectedData() || await storedTokens()) throw new Error('Reload after logout restored protected state');

  // 4b. Back/Forward after logout: step back through every history entry down to the first Provider
  //     page of the latest login, then forward to the end, plus a rapid burst. No entry restores the
  //     session or shows protected data; afterwards the app is usable and the Provider session stays ended.
  await walkWholeLogin('after logout');
  await burstHistory(['back', 'back', 'back', 'forward', 'back', 'forward', 'forward', 'forward', 'back', 'forward']);
  await tab.command('Page.navigate', { url: clientOrigin });
  await waitUntil(() => tab.evaluate(loginEnabled), 'Login after Back/Forward', 45000);
  await assertSafeHere('app after Back/Forward');

  // 5. C4 refresh failure: a fresh login whose Refresh Token is revoked at the Provider; the next refresh
  //    fails and the client must clear its session instead of keeping a fake logged-in UI.
  // Password + MFA are asked again: Back/Forward did not bring the ended Provider session back.
  const third = await loginThroughProvider('password');
  const revoked = await fetch(`${context.baseUrl}/token/revocation`, {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token: third.refreshToken, token_type_hint: 'refresh_token', client_id: 'app04-react-demo' }),
  });
  if (revoked.status !== 200) throw new Error('Refresh Token revocation failed');
  if (!await forceAccessTokenExpiry()) throw new Error('No stored session to expire');
  await reloadAndWait("document.body?.innerText.includes('Your session expired')", 'session expired after failed refresh');
  if (await hasProtectedData()) throw new Error('Protected data rendered after failed refresh');
  if (await storedTokens()) throw new Error('Tokens remained after failed refresh');
  if (!await tab.evaluate(loginEnabled)) throw new Error('Login not offered after failed refresh');
  if (await apiStatus(third.accessToken) !== 401) throw new Error('Access Token of revoked grant still accessed API');
  // 6. "No, stay signed in" (F41-02): the React logout already happened before the Provider page (tokens
  //    revoked, local state cleared), so the app is logged out either way; the choice only keeps the
  //    Provider session. Login then skips password/MFA (Provider SSO) but still asks consent.
  const fourth = await loginThroughProvider('consent'); // Provider session of step 5 is still alive
  await logoutAndConfirm('stay');
  if (await hasProtectedData() || await storedTokens()) throw new Error('Stay signed in kept protected state in the app');
  if (await tab.evaluate(revokeWarning)) throw new Error('Successful revocation reported as failed (stay signed in)');
  if (await apiStatus(fourth.accessToken) !== 401) throw new Error('Access Token still accessed API after stay-signed-in logout');
  if (await refreshAtProvider(fourth.refreshToken) !== '400 invalid_grant') throw new Error('Refresh Token still usable after stay-signed-in logout');
  // Back to the (re-rendered) Provider confirmation and answer again: a stale page must not restore anything.
  await walkHistory(['back'], 'stay: back to confirmation');
  if (!await tab.evaluate("Boolean(document.getElementById('op.logoutForm'))")) throw new Error('Back did not show the Provider logout confirmation again');
  await clickLogoutChoice('stay');
  await waitUntil(() => tab.evaluate(`location.origin === ${JSON.stringify(clientOrigin)} && document.readyState === 'complete'`), 'app after answering the old confirmation', 45000);
  await assertSafeHere('stay: confirmation answered again');
  await walkHistory(['back', 'forward'], 'stay');
  const fifth = await loginThroughProvider('consent');
  if (await apiStatus(fifth.accessToken) !== 200) throw new Error('Login after stay signed in did not reach the API');
  await logoutAndConfirm('yes'); // end the Provider session too
  if (await tab.evaluate(revokeWarning)) throw new Error('Successful revocation reported as failed (final logout)');
  await walkWholeLogin('final');
  await burstHistory(['back', 'forward', 'back', 'back', 'forward', 'forward']);
  await tab.command('Page.navigate', { url: clientOrigin });
  await waitUntil(() => tab.evaluate(loginEnabled), 'Login after final logout', 45000);
  await assertSafeHere('app after final logout');
  const bfcacheRestores = Number(await tab.evaluate("sessionStorage.getItem('m3.e2e.bfcache') ?? 0"));
  console.log(`M3 browser E2E history: ${history.stops} stops (${history.providerStops} Provider, ${history.clientStops} React), bfcache restores of React pages: ${bfcacheRestores}, visited: ${[...history.paths].sort().join(' ')}`);
  if (providerErrors.size) console.log(`M3 browser E2E note: Provider error page seen during history walk at: ${[...providerErrors].join('; ')} (no protected data, app usable afterwards)`);
  console.log('M3 browser E2E PASS: password→MFA→consent→callback→profile→refresh (AT+RT rotated)→RP logout (state echoed, AT1/AT2 401, RT1/RT2 invalid_grant)→reload no data→Back/Forward (+burst) no data/no session→re-login needs password+MFA→RT revoked→refresh fails→session cleared→stay signed in: app logged out, AT 401/RT invalid_grant, next Login consent only→Back/Forward safe.');
}

try { await run(); }
finally {
  browser?.close();
  // Windows keeps the profile lockfile until Chrome has exited; wait (bounded) before removing it.
  if (chrome && chrome.exitCode === null && chrome.signalCode === null) {
    const exited = once(chrome, 'exit');
    chrome.kill('SIGTERM');
    await Promise.race([exited, delay(5000)]);
  }
  vite?.kill('SIGTERM');
  await context?.close();
  if (profileDir) await rm(profileDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}
