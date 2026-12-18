import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
export function fixtureRepository() {
    const parent = mkdtempSync(join(tmpdir(), 'pa2-provenance-'));
    const root = join(parent, 'source');
    const source = resolve(import.meta.dirname, '../..');
    execFileSync('git', [
        'clone', '--quiet', '--shared', '--no-checkout', source, root
    ], {
        stdio: 'ignore'
    });
    const sha = execFileSync('git', ['rev-parse', 'HEAD'], {
        cwd: source,
        encoding: 'utf8'
    }).trim();
    execFileSync('git', ['checkout', '--quiet', '--detach', sha], {
        cwd: root,
        stdio: 'ignore'
    });
    return {
        root,
        sha,
        dispose: () => rmSync(parent, {
            recursive: true,
            force: true
        })
    };
}
