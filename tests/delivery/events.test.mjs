import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verificationGate, gate, requiredJobs } from '../../scripts/delivery/gate.mjs';
const jobs = () => requiredJobs.map(name => ({
    name,
    status: 'completed',
    conclusion: 'success'
}));
test('F-CD-02: PR verifies but cannot publish; main verifies and may publish', () => {
    assert.equal(verificationGate('pull_request', 'refs/pull/49/merge', jobs()), true);
    assert.equal(gate('pull_request', 'refs/pull/49/merge', jobs()), false);
    assert.equal(verificationGate('push', 'refs/heads/main', jobs()), true);
    assert.equal(gate('push', 'refs/heads/main', jobs()), true);
    assert.equal(verificationGate('pull_request_target', 'refs/heads/main', jobs()), false);
    assert.equal(verificationGate('push', 'refs/heads/feature', jobs()), false);
});
test('F-CD-02: PR and main fail closed for failed/cancelled/skipped/missing required CI', () => {
    for (const [event, ref] of [['pull_request', 'refs/pull/49/merge'], ['push', 'refs/heads/main']]) {
        for (const result of ['failure', 'cancelled', 'skipped', null]) {
            for (let i = 0; i < 5; i++) {
                const j = jobs();
                j[i].conclusion = result;
                assert.equal(verificationGate(event, ref, j), false);
                assert.equal(gate(event, ref, j), false);
            }
        }
        for (let i = 0; i < 5; i++) {
            const j = jobs();
            j.splice(i, 1);
            assert.equal(verificationGate(event, ref, j), false);
        }
    }
});
