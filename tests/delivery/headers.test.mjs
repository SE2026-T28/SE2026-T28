import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStaticServer } from '../../deployment/static-server.mjs';
test('static security headers protect HTML, assets, errors and HEAD with an enforcing localhost CSP', async () => {
  const root = mkdtempSync(join(tmpdir(), 'pa2-headers-'));
  writeFileSync(join(root, 'index.html'), '<main>safe</main>');
  writeFileSync(join(root, 'app.js'), 'export {};');
  const server = createStaticServer(root);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    for (const [path, method] of [['/', 'GET'], ['/callback', 'GET'], ['/app.js', 'GET'], ['/missing.js', 'GET'], ['/.env', 'GET'], ['/', 'HEAD'], ['/', 'POST']]) {
      const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, { method });
      const csp = response.headers.get('content-security-policy');
      assert.ok(csp);
      for (const directive of ["default-src 'none'", "script-src 'self'", "frame-ancestors 'none'", "connect-src 'self' http://localhost:3000", "object-src 'none'", "base-uri 'none'"])
        assert.ok(csp.includes(directive));
      assert.equal(response.headers.get('x-frame-options'), 'DENY');
      assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
      assert.ok(!csp.includes('unsafe-eval'));
    }
  }
  finally {
    await new Promise(resolve => server.close(resolve));
    rmSync(root, { recursive: true, force: true });
  }
});
