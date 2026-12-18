import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStaticServer } from '../../deployment/static-server.mjs';
test('static root confines realpath: outside junction/symlink denied; HEAD emits no body', async () => {
    const base = mkdtempSync(join(tmpdir(), 'pa2-link-')), web = join(base, 'web'), outside = join(base, 'outside');
    mkdirSync(web);
    mkdirSync(outside);
    writeFileSync(join(web, 'index.html'), 'demo');
    writeFileSync(join(outside, 'private.txt'), 'synthetic-control');
    symlinkSync(outside, join(web, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
    const server = createStaticServer(web);
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    try {
        const url = 'http://127.0.0.1:' + server.address().port;
        assert.equal((await fetch(url + '/linked/private.txt')).status, 403);
        const h = await fetch(url + '/', {
            method: 'HEAD'
        });
        assert.equal(h.status, 200);
        assert.equal(await h.text(), '');
    }
    finally {
        await new Promise(r => server.close(r));
        rmSync(join(web, 'linked'), {
            recursive: true,
            force: true
        });
        rmSync(base, {
            recursive: true,
            force: true
        });
    }
});
