import { readFileSync, mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, join, relative, isAbsolute } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { tmpdir } from 'node:os';
import { verifyPackage } from './package.mjs';
import { assertManagedDatabase } from '../../identity-server/scripts/test-database.mjs';
const artifactRoot = resolve(process.env.PA2_ARTIFACT ?? '');
const sourceRoot = resolve(import.meta.dirname, '../..');
const relativePath = relative(sourceRoot, artifactRoot);
if (!isAbsolute(relativePath) && !relativePath.startsWith('..')) {
    throw Error('Extract artifact outside source repository');
}
verifyPackage(artifactRoot, process.env.GITHUB_SHA || undefined);
assertManagedDatabase();
const session = JSON.parse(readFileSync(process.env.S3_DATABASE_MANIFEST, 'utf8'));
const ownedSessionDirectory = join(artifactRoot, 'backend/node_modules/.s3-runs/pa2');
let sessionManifestPath;
async function runCheckedCommand(args, cwd, env = process.env) {
    const child = spawn(process.execPath, args, {
        cwd,
        env,
        stdio: 'inherit',
        windowsHide: true
    });
    const [code] = await once(child, 'close');
    if (code !== 0) {
        throw Error('Artifact validation stage failed');
    }
}
try {
    await runCheckedCommand([process.env.npm_execpath, 'ci', '--include=dev'], join(artifactRoot, 'backend'));
    mkdirSync(ownedSessionDirectory, {
        recursive: true
    });
    sessionManifestPath = join(ownedSessionDirectory, 'session.json');
    writeFileSync(sessionManifestPath, JSON.stringify(session), {
        flag: 'wx',
        mode: 0o600
    });
    await runCheckedCommand([process.env.npm_execpath, 'run', 'db:deploy'], join(artifactRoot, 'backend'), {
        ...process.env,
        S3_DATABASE_MANIFEST: sessionManifestPath
    }); // Test the extracted backend independently on an ephemeral loopback port before fixed-profile browser test.
    const { createUserFixtures } = await import('../../identity-server/dist/test/helpers.js');
    const { disconnectPrisma } = await import('../../identity-server/dist/src/db/prisma.js');
    const fixtures = createUserFixtures();
    const probe = createServer().listen(0, '127.0.0.1');
    await once(probe, 'listening');
    const port = probe.address().port;
    await new Promise(r => probe.close(r));
    const issuer = 'http://localhost:' + port;
    const api = spawn(process.execPath, ['dist/src/server.js'], {
        cwd: join(artifactRoot, 'backend'),
        stdio: 'ignore',
        windowsHide: true,
        env: {
            ...process.env,
            NODE_ENV: 'test',
            PORT: String(port),
            OIDC_ISSUER: issuer,
            OIDC_CLIENT_ID: 'app04-react-demo',
            OIDC_REDIRECT_URI: 'http://localhost:5173/callback',
            OIDC_POST_LOGOUT_REDIRECT_URI: 'http://localhost:5173/',
            OIDC_CORS_ORIGIN: 'http://localhost:5173',
            OIDC_SCOPES: 'openid profile email api:read offline_access',
            OIDC_COOKIE_KEYS: randomBytes(32).toString('hex'),
            OIDC_ADAPTER_KEY: randomBytes(32).toString('hex'),
            MFA_MOCK_ENABLED: 'true',
            MFA_DEMO_CODE_ENABLED: 'true',
            MFA_CODE_PEPPER: randomBytes(32).toString('hex')
        }
    });
    try {
        let ready = false;
        for (let i = 0; i < 100; i++) {
            if (api.exitCode !== null) {
                throw Error('Artifact backend exited');
            }
            try {
                ready = (await fetch(issuer + '/health')).status === 200;
                if (ready) {
                    break;
                }
            }
            catch {
            }
            await delay(100);
        }
        if (!ready) {
            throw Error('Artifact backend health failed');
        }
        const d = await (await fetch(issuer + '/.well-known/openid-configuration')).json();
        if (d.issuer !== issuer || !d.code_challenge_methods_supported.includes('S256')) {
            throw Error('Artifact discovery failed');
        }
        await fixtures.track(async () => {
            const response = await fetch(issuer + '/api/users/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: fixtures.email(),
                    password: 'Pa2-' + randomBytes(16).toString('hex')
                })
            });
            if (response.status !== 201) {
                throw Error('Artifact registration failed');
            }
        });
        if ((await fetch(issuer + '/api/protected/profile')).status !== 401) {
            throw Error('Artifact missing-token control failed');
        }
        console.log('PA2 standalone artifact smoke PASS: compiled backend health/discovery/S256/registration201/profile401, ephemeral test port (not full browser profile)');
    }
    finally {
        if (api.exitCode === null && api.signalCode === null) {
            const exit = once(api, 'exit');
            api.kill('SIGTERM');
            await exit;
        }
        await fixtures.cleanup();
        await disconnectPrisma();
    }
    await runCheckedCommand(['scripts/m3-browser-e2e.mjs'], join(sourceRoot, 'identity-server'));
    console.log('PA2 artifact integration PASS');
}
finally {
    if (sessionManifestPath) {
        writeFileSync(sessionManifestPath, '{}');
        rmSync(sessionManifestPath);
    }
}
