// Artifact validation already includes its browser pass. Never run the source pass as well.
export async function runBrowserStages(env, stages) {
  if (env.PA2_ARTIFACT) {
    await stages.artifact();
  }
  else if (env.M3_BROWSER_E2E === '1') {
    await stages.browser();
  }
}
