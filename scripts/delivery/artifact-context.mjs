import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
export function createArtifactEnvironment(base = process.env) {
  return {
    ...base,
    NODE_ENV: 'development',
    PORT: '3000',
    OIDC_ISSUER: 'http://localhost:3000',
    OIDC_CLIENT_ID: 'app04-react-demo',
    OIDC_REDIRECT_URI: 'http://localhost:5173/callback',
    OIDC_POST_LOGOUT_REDIRECT_URI: 'http://localhost:5173/',
    OIDC_SCOPES: 'openid profile email api:read offline_access',
    OIDC_CORS_ORIGIN: 'http://localhost:5173',
    OIDC_COOKIE_KEYS: randomBytes(32).toString('hex'),
    OIDC_ADAPTER_KEY: randomBytes(32).toString('hex'),
    MFA_CODE_PEPPER: randomBytes(32).toString('hex'),
    MFA_MOCK_ENABLED: 'true',
    MFA_DEMO_CODE_ENABLED: 'true'
  };
}
export async function createArtifactContext(artifactRoot, fixtures, assertPortsAvailable) {
  await assertPortsAvailable();
  const env = createArtifactEnvironment();
  const ownedProcesses = [];
  async function stopOwnedProcesses() {
    for (const child of ownedProcesses.reverse()) {
      if (child.exitCode !== null || child.signalCode !== null) {
        continue;
      }
      const exit = once(child, 'exit');
      child.kill('SIGTERM');
      await Promise.race([exit, delay(10000).then(() => {
          throw Error('Owned artifact process did not stop');
        })]);
    }
  }
  try {
    ownedProcesses.push(spawn(process.execPath, ['dist/src/server.js'], {
      cwd: join(artifactRoot, 'backend'),
      env,
      stdio: 'ignore',
      windowsHide: true
    }));
    ownedProcesses.push(spawn(process.execPath, ['deployment/static-server.mjs'], {
      cwd: artifactRoot,
      env,
      stdio: 'ignore',
      windowsHide: true
    }));
    for (const url of ['http://localhost:3000/health', 'http://localhost:5173/']) {
      let ready = false;
      for (let i = 0; i < 100; i++) {
        if (ownedProcesses.some(c => c.exitCode !== null)) {
          throw Error('Artifact process startup failed');
        }
        try {
          if ((await fetch(url)).status === 200) {
            ready = true;
            break;
          }
        }
        catch {
        }
        await delay(100);
      }
      if (!ready) {
        throw Error('Artifact readiness failed');
      }
    }
    const frontend = await fetch('http://localhost:5173/');
    if (frontend.headers.get('x-frame-options') !== 'DENY' || frontend.headers.get('referrer-policy') !== 'no-referrer' || !frontend.headers.get('content-security-policy')?.includes("frame-ancestors 'none'")) {
      throw new Error('Artifact frontend security headers missing');
    }
    const html = await frontend.text();
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^" ]+\.(?:js|css))"/g)].map(match => match[1]);
    if (!assets.some(path => path.endsWith('.js')) || !assets.some(path => path.endsWith('.css'))) throw new Error('Artifact asset inventory incomplete');
    for (const path of assets) {
      const asset = await fetch('http://localhost:5173' + path);
      if (asset.status !== 200 || !asset.headers.get('content-security-policy') || !asset.headers.get('content-type')?.includes(path.endsWith('.js') ? 'javascript' : 'text/css')) throw new Error('Artifact asset/header validation failed');
    }
    console.log('PA2: real frontend HTML/CSS/JS enforcing CSP and security headers PASS; NODE_ENV=development');
    console.log('PA2: compiled artifact backend and static frontend ready; no Vite');
    return {
      baseUrl: 'http://localhost:3000',
      fixtures,
      drainAudit: stopOwnedProcesses,
      close: async () => {
        await stopOwnedProcesses();
        await fixtures.cleanup();
      }
    };
  }
  catch (e) {
    await stopOwnedProcesses();
    throw e;
  }
}
