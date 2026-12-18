import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fixtureRepository } from './fixture-repo.mjs';
import { repositoryIdentity } from '../../scripts/delivery/provenance.mjs';
import { verifyAttemptJobs, requiredJobs } from '../../scripts/delivery/gate.mjs';
test('repository identity derives Git origin and rejects inconsistent CI metadata', () => {
  const f = fixtureRepository();
  const setOrigin = value => execFileSync('git', ['remote', 'set-url', 'origin', value], { cwd: f.root });
  try {
    setOrigin('https://github.com/example/project.git');
    assert.equal(repositoryIdentity(f.root, 'local', {}), 'example/project');
    assert.equal(repositoryIdentity(f.root, 'release', { GITHUB_REPOSITORY: 'example/project' }), 'example/project');
    assert.throws(() => repositoryIdentity(f.root, 'release', { GITHUB_REPOSITORY: 'wrong/project' }));
    assert.throws(() => repositoryIdentity(f.root, 'release', {}));
    setOrigin('git@github.com:example/project.git');
    assert.equal(repositoryIdentity(f.root, 'local', {}), 'example/project');
    setOrigin('https://untrusted.example/example/project.git');
    assert.throws(() => repositoryIdentity(f.root, 'local', {}));
  }
  finally {
    f.dispose();
  }
});
test('rerun evidence: full same-attempt success accepted; partial rerun never borrows earlier success', () => {
  const context = { runId: '123', attempt: '2', sha: 'a'.repeat(40) };
  const jobs = requiredJobs.map(name => ({ name, status: 'completed', conclusion: 'success', run_id: 123, run_attempt: 2, head_sha: context.sha }));
  assert.equal(verifyAttemptJobs(jobs, context), true);
  assert.equal(verifyAttemptJobs(jobs.slice(2), context), false);
  for (const field of ['run_id', 'run_attempt', 'head_sha']) {
    const changed = structuredClone(jobs);
    changed[0][field] = field === 'head_sha' ? 'b'.repeat(40) : 1;
    assert.equal(verifyAttemptJobs(changed, context), false);
    delete changed[0][field];
    assert.equal(verifyAttemptJobs(changed, context), false);
  }
  assert.equal(verifyAttemptJobs([...jobs, jobs[0]], context), false);
  for (const conclusion of ['failure', 'cancelled', 'skipped', null]) {
    const changed = structuredClone(jobs);
    changed[1].conclusion = conclusion;
    assert.equal(verifyAttemptJobs(changed, context), false);
  }
});
