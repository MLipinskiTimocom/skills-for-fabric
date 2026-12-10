# Sprint Planning – Delivery Workflow Plan (draft)

## Decisions so far
- Main branch: `master` (PR-only policy already active)
- Stages: DEV → TEST → PRO; existing `WS_DataAnalytics_Feature_Sprint_Planning` becomes PRO
- Service principal: available
- Versioning: semver from Conventional Commits, git tags + changelog
- Design guide: create new `docs/design-guide.md`
- Tests: Vitest, Playwright E2E (mocked auth), axe, visual regression, post-deploy smoke, AI design review (advisory)
- Weekly PRO → DEV data refresh

## Environments
| Stage | Workspace | Item | Updated by | Data |
|---|---|---|---|---|
| DEV | new `WS_..._Sprint_Planning_DEV` | `sprint-planning` (rayfin dev) | developers, local `rayfin dev` | weekly copy of PRO (+ local test data) |
| TEST | new `WS_..._Sprint_Planning_TEST` | `sprint-planning` | CI, automatically on merge to master | test data / optional PRO copy |
| PRO | existing `WS_DataAnalytics_Feature_Sprint_Planning` | `sprint-planning` (1dc48bbc…) | CI after manual approval | live |

DEV stays outside the promotion chain (feature-branch schemas get applied there by `rayfin dev`).

## Flow
1. `feature/*` branch → local dev against DEV (`rayfin dev`)
2. `npm run pr` → creates the PR with auto-complete (squash) + delete source branch
3. PR pipeline: typecheck, lint, unit, build, design lint, Playwright E2E (mocked auth) + axe + visual, AI design review (comments)
4. Review approved + checks green → auto-merge
5. Deploy pipeline (master): version → build → deploy TEST → smoke → approval → deploy PRO → smoke → git tag + release notes

## Promotion mechanism: options
- A (recommended): ADO multi-stage pipeline, `rayfin up` per stage via SP, ADO Environments for approval
- B: ADO deploys TEST, a Fabric deployment pipeline promotes TEST → PRO (same artifact; functions not covered yet)

## Weekly PRO → DEV data refresh
- Fabric Data Pipeline (scheduled weekly): PRO app SQL DB → DEV app SQL DB, truncate + load in FK order
- Copy only columns that exist in both schemas (DEV may be ahead)
- Exclude platform-managed tables (e.g. Users); owner/RLS fields reference PRO Entra IDs
- GDPR: decide on masking personal data
- Spike needed: can rows be written to the app's SQL DB from outside the app?
- Only relevant once the data service is enabled

## Spikes / open points
- SP: Fabric tenant setting, workspace role, non-interactive `rayfin up` reusing the existing item
- Writing data to the app SQL DB externally (for refresh)
- AI review: Azure OpenAI resource available for the pipeline?
- Signed-in E2E against deployed app needs a user test account (SP tokens not accepted)

## Implementation order
1. Create DEV and TEST workspaces, re-point local `rayfin dev` to DEV
2. `docs/design-guide.md` + PageShell + ESLint design rules + `docs/workflow.md`
3. PR pipeline + branch policies + `npm run pr`
4. SP deploy spike → deploy pipeline (TEST auto, PRO approval), versioning, smoke tests
5. Playwright E2E, axe, visual regression, AI review
6. Weekly data refresh (once data exists)
