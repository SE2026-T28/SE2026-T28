# Local Browser E2E on Windows — `7dfb224`

Rerun of the full local test sequence on 2026-12-26 against an unmodified clean checkout of `7dfb22442f5d9be74cec006bae3bfec60231771e`. The original test scripts were used without changes. Environment: Windows 11, Node 24.22.0, Chrome 159.0.8154.113 and PostgreSQL 17.11 (native instance owned by the harness).

```sh
cd client-demo && npm ci && npm test && npm run build
cd ../identity-server && npm ci
M3_BROWSER_E2E=1 M3_CHROME_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe' npm run test:isolated -- --driver=native
```

| Stage | Result |
| --- | --- |
| Frontend tests and build | 189/189, build PASS |
| Database safety | 7/7 |
| Backend | 297/297 |
| Two parallel fixture/registration suites | 14/14 each |
| Security headers | 2/2 |
| Chrome Browser E2E | PASS |
| Back/Forward history | 27 stops (6 Provider, 21 React), 10 React bfcache restores |
| Cleanup | 0 remaining users, owned instance stopped |

[Full console output](run-2026-12-26.txt). The only edit to the log is the local checkout path, replaced with `<checkout>`. The number of bfcache restores is decided by Chrome and varies between runs.

The `git status` at the end of the log lists generated Prisma client files. The build regenerates them, and they differ from the committed files only in line endings.

This is local evidence with mock MFA and headless Chrome on localhost, not a production deployment test. Firefox, Safari and real mobile devices were not tested. It is a separate run from the one dated 2026-12-23 in the group report.
