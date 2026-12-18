export const requiredJobs = [
    'applications', 'secrets', 'frontend', 'backend (UTC)', 'backend (Asia/Bangkok)'
];
function allRequiredJobsSucceeded(jobs) {
    return requiredJobs.every(name => {
        const matches = jobs.filter(job => job.name === name);
        return matches.length === 1 && matches[0].status === 'completed' && matches[0].conclusion === 'success';
    });
}
export function gate(event, ref, jobs) {
    return event === 'push' && ref === 'refs/heads/main' && allRequiredJobsSucceeded(jobs);
}
export function verificationGate(event, ref, jobs) {
    const allowedEvent = event === 'push' && ref === 'refs/heads/main' ||
        event === 'pull_request' && /^refs\/pull\/\d+\/merge$/.test(ref);
    return allowedEvent && allRequiredJobsSucceeded(jobs);
}
// Enumerate concrete matrix variants from this attempt; the aggregate needs result is not a job inventory.
if (process.argv[1] === import.meta.filename) {
    const mode = process.argv[2] ?? 'verify';
    if (!['verify', 'publish'].includes(mode)) {
        throw new Error('Unknown CI gate mode');
    }
    const jobs = [];
    for (let page = 1;; page++) {
        const response = await fetch(`${process.env.GITHUB_API_URL}/repos/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}/attempts/${process.env.GITHUB_RUN_ATTEMPT}/jobs?per_page=100&page=${page}`, {
            headers: {
                Authorization: `Bearer ${process.env.GH_TOKEN}`,
                Accept: 'application/vnd.github+json'
            },
        });
        if (!response.ok) {
            throw new Error('CI evidence unavailable');
        }
        const data = await response.json();
        jobs.push(...data.jobs);
        if (data.jobs.length < 100) {
            break;
        }
    }
    const allowed = (mode === 'publish' ? gate : verificationGate)(process.env.GITHUB_EVENT_NAME, process.env.GITHUB_REF, jobs);
    if (!allowed) {
        throw new Error('Delivery gate refused: event or required CI job not successful');
    }
    console.log(`All five required CI jobs successful for ${mode} in this run attempt`);
}
