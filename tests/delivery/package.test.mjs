import { execFileSync } from 'node:child_process';
import { fixtureRepository } from './fixture-repo.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { buildPackage, verifyPackage } from '../../scripts/delivery/package.mjs';
test('complete release validates SHA/checksums; tampered, extra environment and incorrect SHA refused', () => {
  const root = mkdtempSync(join(tmpdir(), 'pa2-build-'));
  const fixture = fixtureRepository();
  execFileSync('git', ['remote', 'set-url', 'origin', 'https://github.com/example/project.git'], { cwd: fixture.root });
  const src = fixture.root, dest = join(root, 'package');
  const write = (n, b = 'public demo') => {
    mkdirSync(dirname(join(src, n)), {
      recursive: true
    });
    writeFileSync(join(src, n), b);
  };
  for (const n of [
    'identity-server/dist/src/server.js', 'identity-server/dist/src/generated/prisma/client.js', 'identity-server/package.json', 'identity-server/package-lock.json', 'identity-server/prisma.config.ts', 'identity-server/.env.example', 'identity-server/prisma/schema.prisma', 'identity-server/prisma/migrations/migration_lock.toml', 'identity-server/prisma/migrations/20260101000000_init/migration.sql', 'client-demo/dist/index.html', 'client-demo/package.json', 'client-demo/package-lock.json', 'client-demo/.env.example', 'deployment/static-server.mjs', 'deployment/DEPLOYMENT.md', ...[
      'check-node.cjs', 'prisma-command.mjs', 'prisma-policy.mjs', 'test-database.mjs', 'verify-test-database.mjs'
    ].map(n => 'identity-server/scripts/' + n)
  ]) {
    write(n);
  }
  write('deployment/DEPLOYMENT.md', '# Operator instructions only');
  write('docs/continuous-delivery.md', '# Internal specification must not ship');
  try {
    buildPackage(src, dest, fixture.sha);
    assert.equal(verifyPackage(dest, fixture.sha).sha, fixture.sha);
    assert.equal(readFileSync(join(dest, 'DEPLOYMENT.md'), 'utf8'), '# Operator instructions only');
    assert.equal(verifyPackage(dest).repository, 'example/project');
    assert.equal(verifyPackage(dest).provenance.kind, 'local-candidate');
    assert.equal(verifyPackage(dest).provenance.sourceDirty, true);
    assert.throws(() => verifyPackage(dest, 'b'.repeat(40)));
    writeFileSync(join(dest, 'backend/.env'), 'synthetic');
    assert.throws(() => verifyPackage(dest));
    rmSync(join(dest, 'backend/.env'));
    writeFileSync(join(dest, 'backend/dist/src/server.js'), 'changed');
    assert.throws(() => verifyPackage(dest));
  }
  finally {
    fixture.dispose();
    rmSync(root, {
      recursive: true,
      force: true
    });
  }
});
