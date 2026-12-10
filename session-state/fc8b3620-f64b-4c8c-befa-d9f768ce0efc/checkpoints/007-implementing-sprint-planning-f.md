<overview>
The user is iteratively building a Fabric app called Sprint Planning in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`. The current request is to implement the planning factor and fallback for converting person-days into story points, using the previously agreed calculation and a fallback saved separately per sprint.
</overview>

<history>
1. The app was scaffolded with Rayfin and an isolated feature workspace. The team agreed to build functionality iteratively; SQA and PRO deployment remain on hold.
2. Planned sprint capacity, participants, special events and autosave were implemented. Dates use `de-DE` formatting. The user asked to remove the test-data warning banner and rename the navigation tab **Plan capacity**; both were done.
3. The user asked where data is stored and whether deployments lose or synchronize it. The app uses the SQL database managed by its Fabric data app in the feature workspace. Separate SQA/PRO data apps would use their own databases; deploying schema does not automatically copy test rows, and destructive schema changes require review.
4. The user requested actual capacity. A separate **Actual capacity** tab now copies planned values once for a selected open sprint, permits editing, compares planned and actual totals, and closes sprints. The user chose to keep closed sprints read-only temporarily; independently approved corrections will be implemented later.
5. The user approved applying the actual-capacity schema to the feature workspace and restarting local development. The schema was applied without publishing static content. Create, reload, update, close, read-only and cleanup were verified against the real feature backend; all 95 tests passed.
6. The user now asks to implement the calculation and fallback from person-days to story points. The assistant reviewed the requirements, existing persistence and UI, and asked where the fallback should be stored. The user chose **per sprint**, so changing a later fallback must not change earlier fallback choices. The user also approved adding the necessary table to the existing test feature workspace and restarting the local app after checks, with no SQA/PRO deployment.
</history>

<work_done>
Completed earlier:
- Implemented planned capacity and persisted sprint, participant, capacity and event entities.
- Implemented actual capacity and sprint closure:
  - Added `SprintActual` and `SprintActualCapacity` data entities.
  - Added `ActualCapacity.tsx` and focused tests.
  - Extended storage and autosave for actual entries and closure.
  - Closing requires explicit non-negative whole ordinary-story points, including zero; positive total actual capacity; and confirmation that missing weekday entries count as zero.
  - Closed sprints are read-only in both views. The rule is currently UI-only and can be bypassed through direct API access.
- Updated `_docs\app-requirements.md` and `_docs\todos.md` with temporary limitations.
- Last full validation passed: typecheck, build, lint and 95 tests. A uniquely named validation sprint and its records were deleted afterward and absence verified.

Current factor task:
- Relevant skills were loaded: `capability-router`, `data-modeling`, `rayfin`, `app-design`, and `app-validation`.
- Reviewed requirements, existing code and Rayfin version-matched docs, including known limitations, decorators, permissions and GraphQL.
- Stopped the detached `sprint-planning-dev-actual` development session to avoid live changes while editing and applying the new schema. The user approved the restart.
- **No code changes for the factor task have been made yet.** The app is currently not running locally. Resume implementation, validation, approved schema application and restart.
- Worktree is intentionally dirty with prior uncommitted MVP work. Do not revert it. No commit or push was requested.
</work_done>

<technical_details>
- Active repository: `C:\Users\t7n2\Documents\DASH_Sprint_Planning`, not the environment’s default repository.
- Approved feature workspace: `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578`, ID `57988e29-1246-408c-b173-8c2383643747`; backend item `sprint-planning`. Do not deploy to SQA/PRO.
- Data is currently test/example data only. Access is broader than DASH; effective group and direct API authorization are unverified. The user agreed to one editor at a time. Server-side concurrency, uniqueness, overlap and closure enforcement remain release blockers.
- Factor requirements:
  - For a planned sprint, use up to the **last five completed sprints before that sprint**. This prevents future results from leaking into historical forecasts; requirements also refer to the factor “before the sprint.”
  - Observed factor = sum of eligible points / sum of actual person-days, **not** the average of individual sprint factors.
  - With `n < 5` completed sprints, require a manual fallback and calculate `(n / 5 × observed factor) + ((5 - n) / 5 × fallback)`. With zero completed sprints, the fallback supplies the entire factor. With five, no fallback is required.
  - Forecast = planned person-days × resulting factor, mathematically rounded to a whole story point.
  - Example: three sprints with observed factor 2 and fallback 1 produce `1.6`.
  - Today only completed ordinary-story points are stored. Manual analysis-ticket points must eventually be included, and automatically estimated analysis points excluded, but analysis tickets are not implemented. Explicitly label the current factor as based on ordinary-story points only; do not imply full analysis support.
  - The user selected a **per-sprint saved fallback**. Changes to another sprint’s fallback must not change previous choices.
  - Invalid or missing required fallback must not produce a success-shaped forecast. Distinguish an explicit zero from a missing value. Guard invalid/zero actual historical capacity and numeric overflow explicitly.
- Proposed implementation, not yet committed to code:
  - Add a non-destructive `SprintForecast` entity keyed by the sprint UUID, storing a bounded `fallbackFactor` text value. Follow the existing `@authenticated('*')` test-only pattern and register it in `packages\data\src\index.ts` and `packages\shared\src\index.ts`. Existing sprints without a forecast row must still load.
  - Extend paginated `loadPlanning`, `savePlanning` and autosave validation for the new record, preserving other data and retries.
  - Implement a pure factor calculation helper with focused tests for zero, 1–4, 5 and more completed sprints, weighted sums, prior-date filtering, zero/missing fallback, invalid values and rounding.
  - Display the factor, fallback, forecast and transparent contributing history in **Plan capacity**, using existing TIMOCOM tokens and `de-DE` formatting. Use full calculation precision even if the displayed factor is rounded. Closed sprint fallback should remain read-only in the current test iteration.
  - A fallback input’s incomplete/invalid text must be surfaced, and should not silently save or block unrelated saves without an appropriate status. Existing `usePlanningStorage` blocks all saves on invalid capacity; if using the same pattern, update the status text accordingly.
- Rayfin `2.0.1`; `npm run build` uses `tsc -b --noCheck`, so `npm run typecheck` is a separate required gate. The Data API `.execute()` returns only one page by default; existing storage loops `executePaginated()` using stable ID ordering.
- `npm run dev -- --yes` is Fabric-backed and applies declared backend state. The user approved applying this task’s schema to the specified feature workspace and restarting the local app. Use `app-deployment` before the remote write, run static gates, preview with the explicit workspace ID, and exclude static hosting. Do not use `--force`.
- Previous successful schema-only workflow:
  - Preview: `npx rayfin up -n --workspace-id 57988e29-1246-408c-b173-8c2383643747 --exclude-services staticHosting --json`
  - Apply: same command without `-n`; inspect the JSON result.
  - Restart detached: `npm run dev -- --yes` from the app root, verify readiness and HTTP response.
- Existing browser pages belong to the user. Avoid reloading or changing their active page if it could discard unsaved entries. Open a separate browser page and use uniquely named validation records; delete only those records and verify deletion.
- Project `AGENTS.md` requires the TIMOCOM `_docs\design-guide.md` over generic app-design aesthetics, protected hosting/auth gate, and final validation order: typecheck, build, lint, tests, applicable validators, browser and persistence checks.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\app-requirements.md` — authoritative agreed factor, fallback, rounding, analysis and closure requirements. Update it with the user’s per-sprint fallback decision and current implementation limits.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\todos.md` — release blockers and future analysis, group access, concurrency and approved correction work.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\App.tsx` — plan page and sprint selection; likely place for the factor/forecast component. Its save-status text currently mentions only invalid capacity.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\ActualCapacity.tsx` — actual data entry, closure and read-only state.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\lib\planning-storage.ts` — `SprintDraft`, paginated loading, validation and incremental persistence. Extend for per-sprint fallback.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\hooks\use-planning-storage.ts` — debounced serialized autosave, retries, invalid-state blocking and before-unload warning.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\lib\sprint-planning.ts` — existing date, working-day and safe capacity helpers; reuse where appropriate.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\data\src\index.ts` and `packages\shared\src\index.ts` — runtime entity registration and browser-safe contracts.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\lib\planning-storage.spec.ts`, `hooks\use-planning-storage.spec.ts`, `App.spec.tsx` and `ActualCapacity.spec.tsx` — existing persistence, autosave and UI tests. Their mocked record objects will need the new collection.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\rayfin\rayfin.yml` — MSSQL data enabled, protected static hosting and Fabric auth. Preserve configuration.
</important_files>

<next_steps>
1. Implement the factor helper and focused tests. Handle zero completed sprints without dividing by zero, select only earlier completed sprints, sort by sprint dates, take five, validate totals and use unrounded values for forecasts.
2. Add the per-sprint forecast entity and matching shared contract; extend storage, autosave and mocks. Preserve old records and prevent invalid values from being silently persisted.
3. Build the factor/fallback/forecast UI using existing design tokens. Clearly state that historical points currently include ordinary stories only and that the fallback is saved per sprint.
4. Update directly related requirements and todos.
5. Run `npm run typecheck`, `npm run build`, `npm run lint`, `npm test` serially, plus applicable validators. Fix failures.
6. Load `app-deployment`, preview and apply the approved feature-workspace schema without static deployment or `--force`; inspect the machine-readable result. Restart the local dev server detached and verify it responds.
7. In a separate browser page, test fallback entry and persistence, weighted factor and forecast using uniquely named test sprints, reload and update; clean up only those validation records and verify they are gone.
8. Report results and remaining test-only access, concurrency and analysis-ticket limitations. No SQA/PRO deployment or commit was requested.
</next_steps>