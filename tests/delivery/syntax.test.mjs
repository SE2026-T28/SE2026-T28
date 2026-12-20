import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
test('F-CD-03: every PA2 module parses after formatting', () => {
  const root = resolve(import.meta.dirname, '../..');
  const files = ['identity-server/scripts/delivery-browser-mode.mjs', 'deployment/static-server.mjs', ...readdirSync(resolve(root, 'scripts/delivery')).filter(name => name.endsWith('.mjs')).map(name => 'scripts/delivery/' + name)];
  for (const file of files)
    assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', resolve(root, file)], {
      stdio: 'pipe'
    }), file);
});
