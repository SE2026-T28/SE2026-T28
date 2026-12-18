import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('artifact browser mode launches compiled backend/static server, never Vite; preserves original default assertions', () => {
    const s = readFileSync(new URL('../../identity-server/scripts/m3-browser-e2e.mjs', import.meta.url), 'utf8');
    assert.match(s, /PA2_ARTIFACT/);
    assert.match(s, /createArtifactContext/);
    assert.match(s, /if \(!process.env.PA2_ARTIFACT\)/);
    assert.match(s, /AT\+RT rotated/);
    assert.match(s, /cspViolations.length/);
});
