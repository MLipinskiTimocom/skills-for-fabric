<overview>
The user is iteratively building the Fabric app **Sprint Planning** in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`. They want a usable, understandable app that evolves toward shared DASH sprint planning; SQA/PRO deployment is on hold. The latest request was to save entries, and test-data autosave has now been implemented and verified against the approved feature workspace.
</overview>

<history>
1. The user originally requested a Rayfin Fabric app scaffold, local development and eventual deployment. A feature-workspace/PR-validation workflow was established. Requirements are documented in `_docs\app-requirements.md`.
2. The user chose an iterative approach. An interactive in-memory sprint-planning page was built with sprint creation, manual participants, daily capacity, totals, special events and event editing.
3. The user requested forced `de-DE` dates and Special Events above participants. This was implemented and verified in an `en-US` browser: dates use `DD.MM.YYYY`, German weekday labels and UTC-safe date-only logic. The native calendar popup may follow browser settings. No time fields exist yet.
4. The user then requested that entries be saved.
   - Installed Rayfin documentation was inspected. The data service was already enabled in the feature workspace, but its starter `Item` entity was owner-only and unsuitable for shared planning.
   - The assistant could not inspect workspace access assignments: the Fabric API returned insufficient scopes.
   - The user explicitly said the current workspace contains **test/example data only**, the present access group is broader than DASH, and this is acceptable for now. They approved **one editor at a time** because concurrent writes and overlap checks are not yet server-side safe.
   - The user explicitly approved applying the test-data schema to feature workspace `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578` and restarting local development. No SQA/PRO deployment was performed.
5. The assistant implemented normalized test-data persistence and autosave with loading, saving, saved, invalid and failed/retry states. Typecheck, build, lint and all **90 tests** passed.
6. In a separate browser page against the real feature backend, the assistant created a uniquely named validation sprint, participant, capacity and event; confirmed they survived reload; updated capacity and moved/renamed the event; reloaded and confirmed the updates. The assistant deleted only its own validation records through the typed Rayfin client and confirmed they were absent after reload.
</history>

<work_done>
Recent persistence changes in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`:

- Added `packages\data\src\Sprint.ts`, `SprintParticipant.ts`, `SprintCapacity.ts` and `SprintEvent.ts`. Each uses explicit `@authenticated('*')` permissions for the approved **test-only** iteration.
- Updated `packages\data\src\index.ts` and `packages\shared\src\index.ts` to register the entities and browser-safe contracts.
- Retained the existing owner-scoped starter `Item` entity and registration to avoid an unreviewed destructive schema change. Its eventual retirement is tracked in `_docs\todos.md`.
- Added `packages\frontend\src\lib\planning-storage.ts` for typed Rayfin reads, complete cursor pagination, reconstruction/validation of records, and incremental writes. Sprint, participant, capacity and event records are separate.
- Added `packages\frontend\src\hooks\use-planning-storage.ts` for 500 ms debounced autosave, serialized saves, pending edits during an in-flight save, retry after failures, invalid-capacity blocking and a before-unload warning when changes are unsaved.
- Updated `packages\frontend\src\App.tsx` to load and persist existing interactions. The page explicitly warns that this is test data, workspace members may have access, and only one person should edit at a time. Participant membership and central event types remain unconnected.
- Added `planning-storage.spec.ts` and `use-planning-storage.spec.ts`; updated `App.spec.tsx` and `Root.spec.tsx` with storage mocks.
- Updated `_docs\app-requirements.md` and `_docs\todos.md` to document the test-only decision and release blockers. The most recent edit marked the successful feature-workspace persistence verification complete and left participant integration, access controls, concurrency and `Item` retirement open.
- Prior date-format work added `packages\frontend\src\lib\formatting.ts` and `formatting.spec.ts`, changed the design guide’s date rule, and reordered Special Events.

The local development process is running detached as PowerShell session `sprint-planning-dev-new`, serving `http://localhost:5173`. Its startup output showed declared backend state applied and Vite ready. The browser validation page was `7f0a613d-a29c-48e9-93d4-600060d3727f`; its validation data has been cleaned up.

No commit or push was requested. The worktree contains the prior uncommitted MVP and localization work plus these persistence changes; do not revert unrelated changes.
</work_done>

<technical_details>
- The active app repository is **not** the environment’s default current directory. Use `C:\Users\t7n2\Documents\DASH_Sprint_Planning` explicitly.
- Approved feature workspace: `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578`, ID `57988e29-1246-408c-b173-8c2383643747`. Its existing backend is `sprint-planning`. Do not deploy to SQA/PRO without separate approval.
- A dry-run `npx rayfin up -n --workspace-id 57988e29-1246-408c-b173-8c2383643747 --json` targeted the correct feature workspace with data enabled. The user approved the subsequent development schema application and restart; `npm run dev -- --yes` applied declared backend state without publishing the static app.
- Current access is intentionally broader than the intended eventual DASH group. `@authenticated('*')` grants authenticated users admitted by the service access to the test entities. The app warns users; **do not claim DASH-only authorization is implemented or verified**. Workspace members receive app run access by default according to installed Rayfin documentation.
- The intended eventual MVP group was previously identified as `PBI_AreaData_Admin`, but the user now notes the pure DASH group is not clear yet. Verify effective app, workspace and direct API permissions before real data or release.
- One editor at a time is an explicit temporary test-mode constraint. Client-side overlap detection and last-write behavior are **not concurrency-safe**. Rayfin’s entity decorators do not support composite constraints, and its typed `upsert` performs `findById` followed by create/update rather than an atomic upsert. Server-side uniqueness, overlap enforcement and concurrent edit protection remain release blockers.
- The Rayfin data API’s `.execute()` returns only one page by default. `planning-storage.ts` paginates all four entity collections using stable `id` ordering and `executePaginated()`.
- The persistence implementation uses UUID IDs for sprints, participants, cells and events. Dates remain ISO `YYYY-MM-DD` internally. Capacity and event suggestions are stored as bounded text and validated in quarter-person-day increments. Event IDs remain stable when their dates move.
- Autosave tracks successful individual writes, allowing retries after a partial failure without repeating already completed writes. UI changes made while a save is in flight are queued for a later save. Invalid capacity entries block saving and show an explicit unsaved status.
- The user previously required a production-style interface where eventual release should need only removal of the warning banner. The current temporary backend permissions and concurrency behavior are **not production-ready**, so they must be fixed before that point; do not imply otherwise.
- Installed Rayfin packages are version `2.0.1`. `npm run build` uses `tsc -b --noCheck`, so `npm run typecheck` is a separate required gate.
- Project `AGENTS.md` requires TIMOCOM `_docs\design-guide.md`, protected hosting and the existing authentication gate. Final validation order: typecheck, build, lint, tests, applicable validators, browser checks and persistence checks.
- `rayfin-auth-claims` was inspected but explicitly says not to select/suggest dynamic claims unless the user requests them or the project already enables them; neither is true. Do not assume it as the authorization solution.
- `npm run dev` uses remote Fabric resources and can apply declared state. Avoid `npx rayfin dev status`: an earlier attempt unexpectedly started another dev server. Use documented `npx rayfin up status --json` for read-only status.
- The user’s unsaved earlier browser entries were temporary; the validation sprint used in the latest verification was created and deleted by the assistant. Do not manipulate or reload a user’s active page without considering unsaved edits.
- Windows commands and tool paths use backslashes. Markdown response links to files use absolute paths with forward slashes.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\App.tsx` — interactive UI, test-only warning, status display and handlers connected to autosave.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\hooks\use-planning-storage.ts` — load/autosave orchestration, save states, retry and unload warning.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\lib\planning-storage.ts` — typed Rayfin persistence, pagination, mapping and incremental writes.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\data\src\Sprint.ts`, `SprintParticipant.ts`, `SprintCapacity.ts`, `SprintEvent.ts` — test-data schema and temporary authenticated permissions.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\data\src\index.ts` and `packages\shared\src\index.ts` — runtime entity registration and matching client contracts.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\lib\planning-storage.spec.ts` and `hooks\use-planning-storage.spec.ts` — persistence round-trip, partial failure/retry and in-flight edit tests.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\app-requirements.md` — agreed MVP behavior and explicit temporary test-data/access decision.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\todos.md` — remaining release blockers and completed persistence verification.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\rayfin\rayfin.yml` — enabled MSSQL data, protected hosting and auth; preserve these.
</important_files>

<next_steps>
The requested persistence implementation and real-backend create/reload/update/delete verification are complete. Before replying to the original request, concisely tell the user that sprint, participant, capacity and event entries now autosave and survive reload; mention that this is test-data only and one editor at a time, and that all 90 tests passed. No commit, push or SQA/PRO deployment was made.

For later iterations:
- Implement and verify intended DASH/group and direct API authorization before real data or release.
- Add server-side concurrency-safe capacity uniqueness, sprint overlap and conflict handling.
- Connect DASH participant membership/effective dates and centrally managed event types.
- Review whether the starter `Item` entity contains data before retiring it.
- Continue implementing actual capacity, sprint completion and planning factors only as the user requests.
</next_steps>