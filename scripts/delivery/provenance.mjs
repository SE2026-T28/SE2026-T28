import { execFileSync } from 'node:child_process';
const allowedBuildDirectories = [
  'identity-server/dist/',
  'client-demo/dist/',
  'identity-server/node_modules/',
  'client-demo/node_modules/',
];
function git(root, ...args) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  }).trim();
}
function paths(output) {
  return output.split('\n').filter(Boolean).map(name => name.replaceAll('\\', '/'));
}
/** Only known ignored build/dependency directories are exempt from source cleanliness. */
export function sourceProvenance(root, expectedSha, mode = 'local', context = process.env) {
  if (!['local', 'pr-verification', 'release'].includes(mode)) {
    throw new Error('Unknown artifact mode');
  }
  const actualSha = git(root, 'rev-parse', 'HEAD');
  if (!/^[0-9a-f]{40}$/.test(expectedSha) || actualSha !== expectedSha) {
    throw new Error('Source HEAD differs from requested artifact SHA');
  }
  const tracked = paths(git(root, 'diff', '--name-only', 'HEAD'));
  const untracked = paths(git(root, 'ls-files', '--others', '--exclude-standard'));
  const unexpectedIgnored = paths(git(root, 'ls-files', '--others', '--ignored', '--exclude-standard', '--', '.', ...allowedBuildDirectories.map(directory => ':(exclude)' + directory + '**')))
    .filter(name => !allowedBuildDirectories.some(directory => name.startsWith(directory)));
  const changes = [...new Set([...tracked, ...untracked, ...unexpectedIgnored])].sort();
  const sourceDirty = changes.length !== 0;
  if (mode !== 'local' && sourceDirty) {
    throw new Error('CI artifact refused: source differs from identified revision');
  }
  if (mode !== 'local') {
    if (context.GITHUB_ACTIONS !== 'true' || context.GITHUB_SHA !== actualSha ||
      !/^\d+$/.test(context.GITHUB_RUN_ID ?? '') || !/^\d+$/.test(context.GITHUB_RUN_ATTEMPT ?? '')) {
      throw new Error('CI provenance context missing or inconsistent');
    }
    const mainPush = context.GITHUB_EVENT_NAME === 'push' && context.GITHUB_REF === 'refs/heads/main';
    const pullRequest = context.GITHUB_EVENT_NAME === 'pull_request' && /^refs\/pull\/\d+\/merge$/.test(context.GITHUB_REF ?? '');
    if (mode === 'release' ? !mainPush : !pullRequest) {
      throw new Error('Artifact mode does not match event');
    }
  }
  return {
    kind: {
      local: 'local-candidate',
      'pr-verification': 'pr-verification',
      release: 'main-release'
    }[mode],
    sourceSha: actualSha,
    sourceDirty,
    sourceChanges: changes,
    buildOutputPolicy: 'only backend/frontend dist and node_modules are ignored outputs',
    ci: mode === 'local' ? null : {
      event: context.GITHUB_EVENT_NAME,
      ref: context.GITHUB_REF,
      runId: context.GITHUB_RUN_ID,
      attempt: context.GITHUB_RUN_ATTEMPT,
    },
  };
}
/** Repository identity is bound to the checked-out Git origin, never an arbitrary label. */
export function repositoryIdentity(root, mode, context = process.env) {
  const origin = git(root, 'remote', 'get-url', 'origin');
  const match = /^(?:https:\/\/github\.com\/|git@github\.com:)([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?$/.exec(origin);
  if (!match)
    throw new Error('Unrecognized repository origin');
  const repository = match[1];
  if (mode !== 'local' && (context.GITHUB_REPOSITORY ?? '').toLowerCase() !== repository.toLowerCase()) {
    throw new Error('CI repository metadata differs from Git origin');
  }
  return repository;
}
