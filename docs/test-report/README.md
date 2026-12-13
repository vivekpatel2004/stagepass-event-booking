# Test report

Latest local results: **13 December 2026**.

| Suite | Passed | Skipped | Failed | Notes |
|---|---:|---:|---:|---|
| Backend Vitest | 35 | 0 | 0 | Full suite run against a fresh PostgreSQL 16 `stagepass_test` database after applying migrations. |
| Frontend Vitest | 6 | 0 | 0 | Separate saved run. |
| Playwright (Chromium) | 3 | 0 | 0 | Separate saved run. |

### Coverage

The coverage artifacts are from a previous coverage run and were not regenerated during the latest backend test run:

| Workspace | Statements/lines | Branches | Functions |
|---|---:|---:|---:|
| Backend | 81.52% | 76.19% | 71.87% |
| Frontend | 9.54% | 27.77% | 25.58% |

Playwright results are reported separately and are not included in Vitest coverage.

The latest backend run explicitly set `TEST_DATABASE_URL` and `DATABASE_URL` to the temporary test database. It applied the committed migration and ran the complete backend Vitest suite with no skipped tests. The container used no volume, was bound to loopback, and was removed after the run. The development database and its data were not used or changed.

Vitest and Playwright report files and coverage output are generated locally and ignored by Git. GitHub Actions is configured to upload them as workflow artifacts; no remote workflow result is claimed here.
