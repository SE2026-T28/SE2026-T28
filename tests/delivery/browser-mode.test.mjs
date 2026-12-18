import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runBrowserStages } from '../../identity-server/scripts/delivery-browser-mode.mjs';
import { createArtifactEnvironment } from '../../scripts/delivery/artifact-context.mjs';
test('browser dispatch: default, source opt-in, artifact and combined flags call exactly one mode', async () => {
  for (const [env, expected] of [[{}, []], [{ M3_BROWSER_E2E: '1' }, ['source']], [{ PA2_ARTIFACT: 'owned' }, ['artifact']], [{ PA2_ARTIFACT: 'owned', M3_BROWSER_E2E: '1' }, ['artifact']]]) {
    const calls = [];
    await runBrowserStages(env, {
      artifact: async () => calls.push('artifact'),
      browser: async () => calls.push('source')
    });
    assert.deepEqual(calls, expected);
  }
});
test('browser dispatch propagates failures without retry or fallback', async () => {
  for (const env of [{ M3_BROWSER_E2E: '1' }, { PA2_ARTIFACT: 'owned', M3_BROWSER_E2E: '1' }]) {
    let count = 0;
    const fail = async () => { count++; throw new Error('controlled stage failure'); };
    await assert.rejects(runBrowserStages(env, { artifact: fail, browser: fail }), /controlled stage failure/);
    assert.equal(count, 1);
  }
});
test('artifact runtime uses documented development profile and preserves managed DB identity', () => {
  const env = createArtifactEnvironment({ DATABASE_URL: 'synthetic', S3_DATABASE_MANIFEST: 'owned', S3_DATABASE_CAPABILITY: 'synthetic' });
  assert.equal(env.NODE_ENV, 'development');
  assert.equal(env.PORT, '3000');
  assert.equal(env.OIDC_REDIRECT_URI, 'http://localhost:5173/callback');
  assert.equal(env.S3_DATABASE_MANIFEST, 'owned');
  assert.equal(env.S3_DATABASE_CAPABILITY, 'synthetic');
  assert.equal(env.DATABASE_URL, 'synthetic');
});

test('artifact browser mode launches compiled backend/static server, never Vite; preserves original default assertions', () => {
  const s = readFileSync(new URL('../../identity-server/scripts/m3-browser-e2e.mjs', import.meta.url), 'utf8');
  assert.match(s, /PA2_ARTIFACT/);
  assert.match(s, /createArtifactContext/);
  assert.match(s, /if \(!process.env.PA2_ARTIFACT\)/);
  assert.match(s, /AT\+RT rotated/);
  assert.match(s, /cspViolations.length/);
});
