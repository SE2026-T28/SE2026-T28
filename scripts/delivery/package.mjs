import { sourceProvenance } from './provenance.mjs';
import { cpSync, mkdirSync, readFileSync, writeFileSync, readdirSync, lstatSync, existsSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const hash = b => createHash('sha256').update(b).digest('hex');
export function inventory(root, directory = root) {
    return readdirSync(directory).sort().flatMap(name => {
        const filePath = join(directory, name);
        const fileStat = lstatSync(filePath);
        if (fileStat.isSymbolicLink()) {
            throw Error('Symlink refused');
        }
        return fileStat.isDirectory() ? inventory(root, filePath) : [relative(root, filePath).replaceAll('\\', '/')];
    });
}
const isAllowedPayloadPath = n => /^(backend\/dist\/src\/.+\.js|backend\/(package\.json|package-lock\.json|prisma\.config\.ts|\.env\.example)|backend\/prisma\/(schema\.prisma|migrations\/(migration_lock\.toml|\d+_[a-z_]+\/migration\.sql))|backend\/scripts\/(check-node\.cjs|prisma-command\.mjs|prisma-policy\.mjs|test-database\.mjs|verify-test-database\.mjs)|frontend\/dist\/(index\.html|assets\/[a-zA-Z0-9_.-]+\.(js|css|svg|png|woff2))|frontend\/(package\.json|package-lock\.json|\.env\.example)|deployment\/static-server\.mjs|DEPLOYMENT\.md|release-manifest\.json|checksums\.sha256)$/.test(n);
export function verifyPackage(root, expectedSha) {
    const files = inventory(root);
    if (files.some(n => !isAllowedPayloadPath(n))) {
        throw Error('Artifact file outside allowlist');
    }
    const manifest = JSON.parse(readFileSync(join(root, 'release-manifest.json')));
    if (manifest.format !== 2 ||
        !manifest.provenance ||
        manifest.provenance.sourceSha !== manifest.sha ||
        !['local-candidate', 'pr-verification', 'main-release'].includes(manifest.provenance.kind) ||
        !Array.isArray(manifest.provenance.sourceChanges) ||
        manifest.provenance.sourceDirty !== (manifest.provenance.sourceChanges.length > 0) ||
        (manifest.provenance.kind !== 'local-candidate' && manifest.provenance.sourceDirty)) {
        throw Error('Invalid artifact provenance');
    }
    if (!/^[0-9a-f]{40}$/.test(manifest.sha) || (expectedSha && manifest.sha !== expectedSha)) {
        throw Error('Artifact SHA mismatch');
    }
    const entries = manifest.files.map(({ path, sha256 }) => [path, sha256]);
    const actual = files.filter(n => !['release-manifest.json', 'checksums.sha256'].includes(n));
    if (JSON.stringify(actual.sort()) !== JSON.stringify(entries.map(([n]) => n).sort())) {
        throw Error('Artifact inventory mismatch');
    }
    for (const [n, h] of entries) {
        if (!isAllowedPayloadPath(n) || hash(readFileSync(join(root, n))) !== h) {
            throw Error('Artifact checksum mismatch');
        }
    }
    const checksum = files.filter(n => n !== 'checksums.sha256').sort().map(n => hash(readFileSync(join(root, n))) + '  ' + n).join('\n') + '\n';
    if (readFileSync(join(root, 'checksums.sha256'), 'utf8') !== checksum) {
        throw Error('Checksum ledger mismatch');
    }
    for (const n of [
        'backend/dist/src/server.js', 'backend/dist/src/generated/prisma/client.js', 'backend/package-lock.json', 'backend/prisma/schema.prisma', 'frontend/dist/index.html', 'deployment/static-server.mjs'
    ]) {
        if (!files.includes(n)) {
            throw Error('Required artifact component missing');
        }
    }
    return manifest;
}
export function buildPackage(source, dest, sha, run = 'local', attempt = '1', mode = 'local') {
    const provenance = sourceProvenance(source, sha, mode);
    if (existsSync(dest)) {
        throw Error('Refusing overwrite artifact staging');
    }
    mkdirSync(dest, {
        recursive: true
    });
    const copy = (a, b) => {
        const target = join(dest, b);
        mkdirSync(resolve(target, '..'), {
            recursive: true
        });
        cpSync(join(source, a), target, {
            recursive: true
        });
    };
    copy('identity-server/dist/src', 'backend/dist/src');
    for (const n of ['package.json', 'package-lock.json', 'prisma.config.ts', '.env.example']) {
        copy('identity-server/' + n, 'backend/' + n);
    }
    copy('identity-server/prisma', 'backend/prisma');
    for (const n of [
        'check-node.cjs', 'prisma-command.mjs', 'prisma-policy.mjs', 'test-database.mjs', 'verify-test-database.mjs'
    ]) {
        copy('identity-server/scripts/' + n, 'backend/scripts/' + n);
    }
    copy('client-demo/dist', 'frontend/dist');
    for (const n of ['package.json', 'package-lock.json', '.env.example']) {
        copy('client-demo/' + n, 'frontend/' + n);
    }
    copy('deployment/static-server.mjs', 'deployment/static-server.mjs');
    copy('docs/continuous-delivery.md', 'DEPLOYMENT.md');
    const list = inventory(dest);
    if (list.some(n => !isAllowedPayloadPath(n))) {
        throw Error('Staging allowlist refused');
    }
    const files = list.map(n => ({
        path: n,
        sha256: hash(readFileSync(join(dest, n)))
    }));
    writeFileSync(join(dest, 'release-manifest.json'), JSON.stringify({
        format: 2,
        provenance,
        repository: 'SE2026-T28/SE2026-T28',
        sha,
        run,
        attempt,
        builtAt: new Date().toISOString(),
        node: '24.22.0',
        npm: '11.19.1',
        postgres: '17.11',
        profile: {
            issuer: 'http://localhost:3000',
            client: 'http://localhost:5173'
        },
        files
    }, null, 2) + '\n');
    writeFileSync(join(dest, 'checksums.sha256'), inventory(dest).sort().map(n => hash(readFileSync(join(dest, n))) + '  ' + n).join('\n') + '\n');
    verifyPackage(dest, sha);
}
if (process.argv[1] === import.meta.filename) {
    const [operation, dir, sha, mode = 'local'] = process.argv.slice(2);
    if (operation === 'build') {
        if (execFileSync('git', ['rev-parse', 'HEAD'], {
            encoding: 'utf8'
        }).trim() !== sha) {
            throw Error('Source HEAD differs from requested release SHA');
        }
        buildPackage(process.cwd(), resolve(dir), sha, process.env.GITHUB_RUN_ID, process.env.GITHUB_RUN_ATTEMPT, mode);
    }
    else if (operation === 'verify') {
        verifyPackage(resolve(dir), sha);
    }
    else if (operation === 'assert-release') {
        const manifest = verifyPackage(resolve(dir), sha);
        if (manifest.provenance.kind !== 'main-release') {
            throw Error('Not a release artifact');
        }
        sourceProvenance(process.cwd(), sha, 'release');
    }
    else {
        throw Error('Use build|verify|assert-release directory SHA [local|pr-verification|release]');
    }
}
