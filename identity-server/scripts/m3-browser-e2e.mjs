import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { connect } from 'node:net';
import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const browserPath = process.env.M3_CHROME_PATH ?? '/usr/bin/google-chrome';
const clientRoot = resolve(import.meta.dirname, '../../client-demo');
const clientPort = Number(process.env.M3_CLIENT_PORT ?? 5173);
if (!Number.isInteger(clientPort) || clientPort < 1024 || clientPort > 65535) throw new Error('Invalid owned browser client port');
const clientOrigin = `http://localhost:${clientPort}`;
const previous = {
  MFA_MOCK_ENABLED: process.env.MFA_MOCK_ENABLED,
  MFA_DEMO_CODE_ENABLED: process.env.MFA_DEMO_CODE_ENABLED,
  MFA_CODE_PEPPER: process.env.MFA_CODE_PEPPER,
};
process.env.MFA_MOCK_ENABLED = 'true';
process.env.MFA_DEMO_CODE_ENABLED = 'true';
process.env.MFA_CODE_PEPPER = randomBytes(32).toString('hex');
let context;
let browserActorId;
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
      if (message.error) waiter.reject(new Error(`Chrome DevTools ${waiter.method} failed (code ${message.error.code})`));
      else waiter.resolve(message.result);
    });
  }
  command(method, params = {}) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.waiters.set(id, { resolve, reject, method });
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
  if (process.env.PA2_ARTIFACT) {
    if (clientPort !== 5173) throw new Error('Artifact profile requires client port5173');
    const { createUserFixtures } = await import(helpersUrl.href);
    const { createArtifactContext } = await import(new URL('../../scripts/delivery/artifact-context.mjs', import.meta.url));
    context = await createArtifactContext(process.env.PA2_ARTIFACT, createUserFixtures(), async () => {
      if (await portInUse(3000) || await portInUse(5173)) throw new Error('PA2 BLOCKED: existing process owns demo ports; never stopped');
    });
  } else context = await createIntegrationTestContext(authenticateUser, clientOrigin);
  const email = context.fixtures.email();
  const password = `M3-browser-${randomBytes(12).toString('hex')}`;
  let user;
  // An HTTP 200 on clientPort would not prove it is the Vite started below (a stale server could answer),
  // so refuse to start when the port is taken and later require our own child to be alive.
  if (!process.env.PA2_ARTIFACT) {
    if (await portInUse(clientPort)) {
      throw new Error(`M3 browser E2E environment conflict: port ${clientPort} is already in use by another process. Stop that process yourself (for example a running npm run dev in client-demo) and rerun; this script does not stop processes it did not start.`);
    }
    vite = spawn(process.execPath, [join(clientRoot, 'node_modules/vite/bin/vite.js'), '--host', 'localhost', '--port', String(clientPort), '--strictPort'], {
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
    if (viteExit) throw new Error(`M3 browser E2E environment failure: the Vite child exited (${viteExit}) before it was confirmed ready; any HTTP answer on :${clientPort} came from another process (port conflict).`);
  }
  const tab = await startBrowser();
  const evidenceDir = process.env.M3_EVIDENCE_DIR;
  if (evidenceDir) await mkdir(evidenceDir, { recursive: true });
  const browserVersion = (await tab.command('Browser.getVersion')).product;
  console.log(`Browser: ${browserVersion}; owned frontend port=${clientPort}`);
  // Network ledger deliberately excludes URL query/path UID, headers, bodies and token values.
  const network = [];
  const documentRequests = [];
  const cspViolations = [];
  await tab.command('Network.enable');
  await tab.command('Log.enable');
  tab.ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Log.entryAdded' && /content security policy|refused to (load|apply|execute)/i.test(message.params.entry.text)) {
      cspViolations.push(message.params.entry.text);
    }
    if (message.method === 'Network.requestWillBeSent' && message.params.type === 'Document') {
      const request = message.params.request;
      documentRequests.push({ method: request.method, interaction: new URL(request.url).pathname.startsWith('/interaction/') });
    }
    if (message.method !== 'Network.responseReceived') return;
    const response = message.params.response;
    const path = new URL(response.url).pathname;
    const kind = path === '/api/users/register' ? 'registration' : path.startsWith('/interaction/') ? 'interaction' : path === '/token' ? 'token' : path === '/api/protected/profile' ? 'profile' : ['/assets/auth.css', '/assets/logout.css', '/assets/interaction.js', '/assets/registration.js'].includes(path) ? path : null;
    if (kind) network.push({ kind, status: response.status, mime: response.mimeType });
  });
  async function screenshot(name) {
    if (!evidenceDir) return;
    const { data } = await tab.command('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(evidenceDir, `${name}.png`), Buffer.from(data, 'base64'));
  }
  await tab.command('Page.navigate', { url: clientOrigin });
  await waitUntil(() => tab.evaluate("Boolean([...document.querySelectorAll('a')].find(a => a.textContent === 'Đăng ký'))"), 'React registration link');
  await tab.evaluate("[...document.querySelectorAll('a')].find(a => a.textContent === 'Đăng ký').click()");
  await waitUntil(() => tab.evaluate("Boolean(document.getElementById('registration'))"), 'Identity Server registration form');
  if (!await tab.evaluate("getComputedStyle(document.querySelector('.auth-side')).display === 'flex'")) throw new Error('Registration CSS did not apply');
  await screenshot('registration-desktop');
  await tab.command('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  if (!await tab.evaluate('document.documentElement.scrollWidth <= innerWidth')) throw new Error('Registration overflows mobile viewport');
  await screenshot('registration-mobile');
  await tab.command('Emulation.clearDeviceMetricsOverride');
  const fillRegistration = (e, p, confirm = p) => tab.evaluate(`document.querySelector('[name=email]').value=${JSON.stringify(e)};document.querySelector('[name=password]').value=${JSON.stringify(p)};document.querySelector('[name=confirmPassword]').value=${JSON.stringify(confirm)};document.querySelector('#registration').requestSubmit()`);
  await fillRegistration('invalid', password);
  await waitUntil(() => tab.evaluate("document.querySelector('[role=alert]').textContent.includes('Email không hợp lệ')"), 'invalid email UI');
  await fillRegistration(email, 'short');
  await waitUntil(() => tab.evaluate("document.querySelector('[role=alert]').textContent.includes('8 đến 128')"), 'short password UI');
  await fillRegistration(email, password, 'different');
  await waitUntil(() => tab.evaluate("document.querySelector('[role=alert]').textContent.includes('không khớp')"), 'confirmation mismatch UI');
  if (network.some(entry => entry.kind === 'registration')) throw new Error('Invalid UI inputs reached registration API');
  const offlineEmail = context.fixtures.email();
  await tab.command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  try {
    await fillRegistration(offlineEmail, password);
    await waitUntil(() => tab.evaluate("document.querySelector('[role=alert]').textContent.includes('Không thể kết nối')"), 'browser offline registration error');
    if (!await tab.evaluate("!document.querySelector('#registration button').disabled")) throw new Error('Offline registration left submit disabled');
  } finally {
    await tab.command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  }
  await context.fixtures.track(async () => {
    await fillRegistration(email, password);
    // Simulate a second submit while the real HTTP operation is pending.
    await tab.evaluate("document.querySelector('#registration').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))");
    await waitUntil(() => tab.evaluate("!document.querySelector('#registration-success').hidden"), 'registration success');
  });
  if (network.filter(entry => entry.kind === 'registration' && entry.status === 201).length !== 1) throw new Error('Registration did not submit exactly once');
  const { getPrisma } = await import(new URL('../dist/src/db/prisma.js', import.meta.url));
  user = await getPrisma().user.findUnique({ where: { email }, select: { id: true } });
  if (!user) throw new Error('Browser registration did not persist a user');
  browserActorId = user.id;
  await screenshot('registration-success');
  if (await tab.evaluate("Object.keys(sessionStorage).some(k=>k.startsWith('oidc.user:'))")) throw new Error('Registration silently signed in');
  await tab.command('Page.navigate', { url: `${context.baseUrl}/register` });
  await waitUntil(() => tab.evaluate("Boolean(document.getElementById('registration'))"), 'duplicate registration form');
  await fillRegistration(email, password);
  await waitUntil(() => tab.evaluate("document.querySelector('[role=alert]').textContent.includes('Email đã được đăng ký')"), 'duplicate email UI');
  if (!network.some(entry => entry.kind === 'registration' && entry.status === 409)) throw new Error('Duplicate email not rejected by real API');
  console.log('Registration browser PASS: invalid email/password/confirmation blocked before HTTP; offline request fails safely; valid API201 persisted; double submit one write; duplicate API409; no automatic login; desktop/mobile layout.');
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
  let loginHistoryStart = 0;
  let lastInteractionUrl;
  const navigationHistory = () => waitUntil(() => tab.command('Page.getNavigationHistory'), 'read settled navigation history');
  async function loginThroughProvider(expect = 'password', decision = 'yes') {
    await tab.command('Page.navigate', { url: clientOrigin });
    await waitUntil(() => tab.evaluate(`location.origin === ${JSON.stringify(clientOrigin)} && document.readyState === 'complete'`), 'React home before login');
    loginHistoryStart = (await navigationHistory()).currentIndex;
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
    lastInteractionUrl = await tab.evaluate('location.origin + location.pathname');
    if (landed === 'password') await passwordAndMfa();
    if (decision === 'no') {
      await waitUntil(() => tab.evaluate("Boolean(document.querySelector('button[name=allow][value=no]'))"), 'Provider consent rejection');
      await tab.evaluate("document.querySelector('button[name=allow][value=no]').click()");
      await waitUntil(() => tab.evaluate(`location.origin === ${JSON.stringify(clientOrigin)} && document.body?.innerText.includes('access_denied') && Boolean([...document.querySelectorAll('a')].find(a => a.textContent.trim() === 'Back to login'))`), 'React access_denied after denied consent', 45000);
      if (await hasProtectedData() || await storedTokens()) throw new Error('Denied consent left protected state');
      return null;
    }
    return consentAndProfile();
  }
  let wrongMfaChecked = false;
  let wrongPasswordChecked = false;
  async function passwordAndMfa() {
    await screenshot('login-empty');
    if (!await tab.evaluate("getComputedStyle(document.querySelector('.auth-side')).display === 'flex'")) throw new Error('Login CSS did not apply');
    if (process.env.PA2_ARTIFACT && !wrongPasswordChecked) {
      wrongPasswordChecked = true;
      const previousFailures = network.filter(entry => entry.kind === 'interaction' && entry.status === 401).length;
      const wrongPassword = 'Wrong-' + randomBytes(16).toString('hex');
      await tab.evaluate(`document.querySelector('input[name=email]').value = ${JSON.stringify(email)}; document.querySelector('input[name=password]').value = ${JSON.stringify(wrongPassword)}; document.querySelector('form').requestSubmit()`);
      await waitUntil(() => tab.evaluate("document.querySelector('[role=alert]')?.textContent.includes('Email hoặc mật khẩu không chính xác')"), 'known-account wrong password rejected');
      await waitUntil(() => network.filter(entry => entry.kind === 'interaction' && entry.status === 401).length === previousFailures + 1, 'known-account wrong-password HTTP401');
      if (await tab.evaluate("Boolean(document.querySelector('aside code')) || new URL(location.href).searchParams.has('code')")) throw new Error('Wrong password bypassed login');
      console.log('PA2 known-account wrong-password control PASS: HTTP401, no MFA or authorization code; valid password follows on same account');
    }
    await tab.evaluate(`document.querySelector('input[name=email]').value = ${JSON.stringify(email)}; document.querySelector('input[name=password]').value = ${JSON.stringify(password)}; document.querySelector('form').requestSubmit()`);
    const demoCode = await waitUntil(() => tab.evaluate("document.querySelector('aside code')?.textContent"), 'mock MFA challenge');
    const prematureCode = await tab.evaluate("new URL(location.href).searchParams.has('code')");
    if (prematureCode) throw new Error('Password bypassed MFA');
    await tab.evaluate("document.querySelector('aside code').style.visibility='hidden'");
    await screenshot('mfa-code-redacted');
    await tab.evaluate("document.querySelector('aside code').style.visibility=''");
    if (!await tab.evaluate("getComputedStyle(document.querySelector('.auth-side')).display === 'flex'")) throw new Error('MFA CSS did not apply');
    if (!wrongMfaChecked) {
      wrongMfaChecked = true;
      const wrong = demoCode === '000000' ? '000001' : '000000';
      await tab.evaluate(`document.querySelector('input[name=code]').value = ${JSON.stringify(wrong)}; document.querySelector('form').requestSubmit()`);
      await waitUntil(() => tab.evaluate("document.querySelector('[role=alert]')?.textContent.includes('Mã xác minh không hợp lệ')"), 'wrong MFA rejected');
      if (await storedTokens()) throw new Error('Wrong MFA issued a session');
    }
    await tab.evaluate(`document.querySelector('input[name=code]').value = ${JSON.stringify(demoCode)}; document.querySelector('form').requestSubmit()`);
  }
  async function consentAndProfile() {
    await waitUntil(() => tab.evaluate("Boolean(document.querySelector('button[name=allow][value=yes]'))"), 'Provider consent');
    if (!await tab.evaluate("getComputedStyle(document.querySelector('.auth-side')).display === 'flex'")) throw new Error('Consent CSS did not apply');
    await screenshot('consent');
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
    if (!await tab.evaluate("getComputedStyle(document.querySelector('main')).borderTopLeftRadius === '18px'")) throw new Error('Logout CSS did not apply');
    await screenshot(`logout-confirmation-${choice}`);
    await clickLogoutChoice(choice);
    await waitUntil(() => tab.evaluate("document.body?.innerText.includes('You are logged out')"), 'React logout return', 45000);
    await screenshot(`react-logged-out-${choice}`);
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
  async function assertSafeHere(label, expectedOrigin) {
    // Capture origin and safety in one document snapshot: a Provider history page may redirect
    // back to React between two CDP calls. A React snapshot must never count as a Provider visit.
    const here = await waitUntil(() => tab.evaluate(`document.readyState === 'complete'
      ${expectedOrigin ? `&& location.origin === ${JSON.stringify(expectedOrigin)}` : ''} && ({
      origin: location.origin, path: location.pathname, text: document.body?.innerText ?? '',
      protectedData: Boolean(document.querySelector('[data-testid=api-sub]')) })`), `${label}: page settled`, 45000);
    if (here.protectedData || await hasProtectedData()) throw new Error(`${label}: protected data rendered`);
    if (here.origin === clientOrigin && await storedTokens()) throw new Error(`${label}: tokens restored`);
    if (here.origin !== clientOrigin) {
      // Classify Provider error pages by a fixed kind; the page text itself is never printed.
      const kind = /ERR_CACHE_MISS|resubmit the form/i.test(here.text) ? 'cache-resubmit'
        : /could not find logout details/i.test(here.text) ? 'logout-details'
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
  const historyIndex = async () => (await navigationHistory()).currentIndex;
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
  // Walk the captured pre-login/logout range, including its existing Provider entries,
  // then return to the logged-out app. Enhanced forms no longer retain credential POST entries.
  async function walkWholeLogin(label) {
    const { currentIndex, entries } = await navigationHistory();
    const i = loginHistoryStart;
    const providerStopsBefore = history.providerStops;
    const providerEntries = entries.slice(i, currentIndex + 1).filter(entry => {
      const url = new URL(entry.url);
      return url.origin === context.baseUrl;
    });
    if (!providerEntries.length) throw new Error(`${label}: login/logout history has no Provider entry`);
    // Script-driven history traversal may skip entries without user activation. Also select each
    // existing Provider entry through Chrome's own history API, as in the browser history menu.
    // Do not create an entry or let the forced old-URL control below satisfy this assertion.
    for (const entry of providerEntries) {
      await tab.command('Page.navigateToHistoryEntry', { entryId: entry.id });
      await waitUntil(async () => {
        const state = await navigationHistory();
        return state.entries[state.currentIndex]?.id === entry.id;
      }, `${label}: Chrome selected Provider history entry`);
      const here = await assertSafeHere(`${label}: Chrome Provider history`, context.baseUrl);
      if (here.origin !== context.baseUrl) throw new Error(`${label}: Provider history entry did not reach the Provider`);
    }
    await tab.command('Page.navigateToHistoryEntry', { entryId: entries[currentIndex].id });
    await waitUntil(async () => {
      const state = await navigationHistory();
      return state.entries[state.currentIndex]?.id === entries[currentIndex].id;
    }, `${label}: Chrome returned to logout history entry`);
    await assertSafeHere(`${label}: Chrome history return`, clientOrigin);
    const backSteps = (await historyIndex()) - i;
    // Enhanced forms replace the interaction GET instead of retaining POST documents. Walk the
    // entire captured login range, and separately force the exact old interaction URL below.
    if (backSteps < 1 || !entries[i]) throw new Error(`${label}: login history did not move`);
    await walkHistory(Array(backSteps).fill('back'), `${label} back`);
    if ((await historyIndex()) !== i) throw new Error(`${label}: did not reach the pre-login entry`);
    await walkHistory(Array(backSteps).fill('forward'), `${label} forward`);
    // Check the actual history walk before the separate forced old-URL recovery control below.
    if (history.providerStops <= providerStopsBefore) throw new Error(`${label}: history walk never visited the Provider`);
    console.log(`Browser history coverage ${label}: capturedProviderEntries=${providerEntries.length}; visitedProviderDuringHistory=true`);
    if (!lastInteractionUrl) throw new Error('Missing real interaction URL control');
    await tab.command('Page.navigate', { url: lastInteractionUrl });
    await waitUntil(() => tab.evaluate("document.body?.innerText.includes('Phiên đăng nhập đã kết thúc')"), 'completed interaction recovery');
    await assertSafeHere(`${label}: actual old interaction URL`);
    await tab.command('Page.navigate', { url: clientOrigin });
    await waitUntil(() => tab.evaluate(loginEnabled), 'app after old interaction recovery');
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
  console.log('Browser stage PASS: new account login/MFA/consent/callback/profile');
  // The completed credential/MFA/consent flow must not leave POST documents in browser history.
  // Back to an old URL is tested separately below, rather than replaying credential POSTs.
  await tab.evaluate("document.querySelectorAll('dd').forEach(node=>node.style.visibility='hidden')");
  await screenshot('dashboard-redacted');
  await tab.evaluate("document.querySelectorAll('dd').forEach(node=>node.style.visibility='')");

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
  if (providerErrors.size) console.log(`M3 browser E2E note: Provider error page seen during history walk at: ${[...providerErrors].join('; ')} (no protected data, app usable afterwards)`);
  if (providerErrors.size) throw new Error('Technical Provider/browser error resurfaced during new-flow history');
  await loginThroughProvider('password', 'no');
  console.log('Browser stage PASS: wrong MFA rejected; correct MFA accepted; consent refusal leaves no protected session.');
  await tab.command('Page.navigate', { url: `${context.baseUrl}/interaction/old-completed-interaction/login` });
  await waitUntil(() => tab.evaluate("document.body?.innerText.includes('Phiên đăng nhập đã kết thúc')"), 'old login GET recovery');
  await screenshot('expired-interaction');
  await tab.command('Page.navigate', { url: `${context.baseUrl}/api/protected/profile` });
  await waitUntil(() => tab.evaluate("document.body?.innerText.includes('invalid_token')"), 'direct protected API rejects missing Bearer');
  if (!await tab.evaluate("JSON.parse(document.body.innerText).error === 'invalid_token'")) throw new Error('Unexpected direct protected API response');
  await screenshot('protected-api-without-token');
  await tab.command('Page.navigate', { url: `${clientOrigin}/dashboard` });
  await waitUntil(() => tab.evaluate(loginEnabled), 'direct client route after logout');
  await assertSafeHere('direct client dashboard route after logout');
  if (!network.some(entry => entry.kind === 'profile' && entry.status === 401)) throw new Error('Missing protected API401 control');
  if (documentRequests.some(request => request.interaction && request.method === 'POST')) throw new Error('Interaction credential POST became a browser history document');
  for (const path of ['/assets/auth.css', '/assets/logout.css', '/assets/interaction.js', '/assets/registration.js']) {
    if (!network.some(entry => entry.kind === path && entry.status === 200)) throw new Error(`Browser asset did not load: ${path}`);
  }
  if (cspViolations.length) throw new Error(`Browser reported ${cspViolations.length} CSP violations`);
  console.log(`M3 browser E2E history: ${history.stops} stops (${history.providerStops} Provider, ${history.clientStops} React), bfcache restores of React pages: ${bfcacheRestores}, visited: ${[...history.paths].sort().join(' ')}`);
  if (evidenceDir) await writeFile(join(evidenceDir, 'network-safe.json'), JSON.stringify({ browserVersion, network, documentRequests, historyStops: history.stops, providerErrors: [...providerErrors], cspViolationCount: cspViolations.length }, null, 2));
  if (process.env.PA2_ARTIFACT) {
    // An explicit negative consent control on the same real services; no token may survive.
    await tab.command('Page.navigate', { url: clientOrigin });
    await waitUntil(() => tab.evaluate(loginEnabled), 'consent denial login ready');
    await tab.evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === 'Login').click()");
    await waitUntil(() => tab.evaluate("Boolean(document.querySelector('button[name=allow][value=no]'))"), 'consent denial form');
    await tab.evaluate("document.querySelector('button[name=allow][value=no]').click()");
    await waitUntil(() => tab.evaluate("location.origin === "+JSON.stringify(clientOrigin)+" && Boolean(document.querySelector('[role=alert]'))"), 'denied consent callback');
    if (await storedTokens() || await hasProtectedData()) throw new Error('Denied consent established protected session');
    if (cspViolations.length) throw new Error('CSP violation during consent denial');
    console.log('Browser consent denial PASS: no tokens or protected data');
  }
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
  try {
    if (context && browserActorId) {
      await context.drainAudit();
      const { getPrisma } = await import(new URL('../dist/src/db/prisma.js', import.meta.url));
      await getPrisma().auditEvent.deleteMany({ where: { actorId: browserActorId } });
      if (await getPrisma().auditEvent.count({ where: { actorId: browserActorId } }) !== 0) throw new Error('Owned browser audit fixture residue');
      console.log('Browser cleanup: owned actor audit rows=0.');
    }
  } finally {
    await context?.close();
    if (process.env.PA2_ARTIFACT) { const { disconnectPrisma } = await import(new URL('../dist/src/db/prisma.js', import.meta.url)); await disconnectPrisma(); }
  }
  if (profileDir) await rm(profileDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}
