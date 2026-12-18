import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fixtureRepository } from './fixture-repo.mjs';
import { sourceProvenance } from '../../scripts/delivery/provenance.mjs';
const context = sha => ({
    GITHUB_ACTIONS: 'true',
    GITHUB_EVENT_NAME: 'push',
    GITHUB_REF: 'refs/heads/main',
    GITHUB_SHA: sha,
    GITHUB_RUN_ID: '123',
    GITHUB_RUN_ATTEMPT: '1'
});
test('F-CD-01: clean exact revision is release; SHA mismatch cannot release', () => {
    const f = fixtureRepository();
    try {
        assert.equal(sourceProvenance(f.root, f.sha, 'release', context(f.sha)).kind, 'main-release');
        assert.throws(() => sourceProvenance(f.root, '0'.repeat(40), 'release', context(f.sha)));
        assert.throws(() => sourceProvenance(f.root, f.sha, 'release', {}));
    }
    finally {
        f.dispose();
    }
});
test('F-CD-01: uncommitted tracked/untracked/ignored inputs are local-only; build output is not source drift', () => {
    const f = fixtureRepository();
    try {
        for (const dir of ['identity-server/dist', 'client-demo/dist', 'identity-server/node_modules']) {
            mkdirSync(join(f.root, dir), {
                recursive: true
            });
        }
        writeFileSync(join(f.root, 'identity-server/dist/output.js'), 'build output');
        writeFileSync(join(f.root, 'identity-server/node_modules/build-cache'), 'dependency output');
        assert.equal(sourceProvenance(f.root, f.sha, 'release', context(f.sha)).sourceDirty, false);
        appendFileSync(join(f.root, 'README.md'), '\nsource drift\n');
        assert.equal(sourceProvenance(f.root, f.sha, 'local').sourceDirty, true);
        assert.throws(() => sourceProvenance(f.root, f.sha, 'release', context(f.sha)));
    }
    finally {
        f.dispose();
    }
    const g = fixtureRepository();
    try {
        writeFileSync(join(g.root, 'uncommitted.mjs'), 'export {};');
        assert.throws(() => sourceProvenance(g.root, g.sha, 'release', context(g.sha)));
        const local = sourceProvenance(g.root, g.sha, 'local');
        assert.equal(local.kind, 'local-candidate');
        assert.ok(local.sourceChanges.includes('uncommitted.mjs'));
    }
    finally {
        g.dispose();
    }
    const h = fixtureRepository();
    try {
        writeFileSync(join(h.root, 'identity-server/.env'), 'SYNTHETIC_ONLY=true');
        assert.equal(sourceProvenance(h.root, h.sha, 'local').sourceDirty, true);
        assert.throws(() => sourceProvenance(h.root, h.sha, 'release', context(h.sha)));
    }
    finally {
        h.dispose();
    }
});
