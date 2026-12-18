import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gate, requiredJobs } from '../../scripts/delivery/gate.mjs';
import { createStaticServer } from '../../deployment/static-server.mjs';
import { verifyPackage } from '../../scripts/delivery/package.mjs';
const jobs = () => requiredJobs.map(name => ({
    name,
    status: 'completed',
    conclusion: 'success'
}));
test('gate: exact successful main push, rejects each failed/cancelled/skipped/missing backend variant', () => {
    assert.equal(gate('push', 'refs/heads/main', jobs()), true);
    for (const result of ['failure', 'cancelled', 'skipped', null]) {
        for (let i = 0; i < 5; i++) {
            const j = jobs();
            j[i].conclusion = result;
            assert.equal(gate('push', 'refs/heads/main', j), false);
        }
    }
    for (let i = 0; i < 5; i++) {
        const j = jobs();
        j.splice(i, 1);
        assert.equal(gate('push', 'refs/heads/main', j), false);
    }
    assert.equal(gate('pull_request', 'refs/heads/main', jobs()), false);
    assert.equal(gate('push', 'refs/heads/other', jobs()), false);
    const j = jobs();
    j[0].status = 'in_progress';
    assert.equal(gate('push', 'refs/heads/main', j), false);
});
test('static: SPA callback, asset MIME, unknown assets404, dotfiles and traversal denied', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'pa2-static-'));
    await writeFile(join(dir, 'index.html'), '<main>demo</main>');
    await writeFile(join(dir, 'a.js'), 'export {};');
    await writeFile(join(dir, '.env'), 'synthetic');
    const server = createStaticServer(dir);
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    try {
        assert.equal(await (await fetch(base + '/callback?code=synthetic')).text(), '<main>demo</main>');
        assert.match((await fetch(base + '/a.js')).headers.get('content-type'), /javascript/);
        assert.equal((await fetch(base + '/missing.js')).status, 404);
        assert.equal((await fetch(base + '/.env')).status, 403);
        assert.equal((await fetch(base + '/%2e%2e%2fsecret')).status, 403);
        assert.equal((await fetch(base + '/', {
            method: 'POST'
        })).status, 405);
    }
    finally {
        await new Promise(r => server.close(r));
        await rm(dir, {
            recursive: true,
            force: true
        });
    }
});
test('package verifier rejects incomplete payload', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'pa2-empty-'));
    try {
        assert.throws(() => verifyPackage(dir));
    }
    finally {
        await rm(dir, {
            recursive: true,
            force: true
        });
    }
});
