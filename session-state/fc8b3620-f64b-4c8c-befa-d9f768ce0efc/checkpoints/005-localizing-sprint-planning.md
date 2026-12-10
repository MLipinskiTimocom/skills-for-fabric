<overview>
The user is iteratively building a Fabric app called Sprint Planning in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`. They want to see and try each iteration, while the app evolves toward shared DASH sprint planning and eventual SQA/production readiness.

The latest request is to **force de-DE date and time formatting** and place **Special Events above participants**. This request is not yet implemented.
</overview>

<history>
1. The user originally requested a Rayfin Fabric app scaffold, local development and eventual deployment. A feature-workspace and PR-validation workflow was established; deployment automation remains on hold.
2. MVP requirements were documented in `_docs\app-requirements.md`. The first slice covers sprint creation, daily planned capacity, totals, special events and eventual autosave.
3. The user specified that MVP users share DASH data and that `PBI_AreaData_Admin` is the intended Entra group. Additional teams and per-team isolation are deferred. Actual group identity, sharing, direct API access and membership integration remain unverified.
4. The `data-modeling` pack was applied. It created a starter `Item` entity with owner-only permissions. The assistant temporarily disabled the data service, then re-enabled it when the user explicitly requested this.
5. The user approved local development against feature workspace `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578`, ID `57988e29-1246-408c-b173-8c2383643747`. A dry run confirmed the target; `npm run dev` applied the enabled service to the feature backend. `npx rayfin up status --json` reported `data: true`; no SQA/PRO deployment was performed.
6. After the user pointed out that only the starter screen was visible, an interactive, **unsaved in-memory** planning page was implemented. It has no seeded sample data. The user can create sprints, manually enter participants, enter daily capacity, fill empty weekdays, see totals, and mark special events.
7. The user liked the layout but requested event editing and production-style labels rather than “draft” on buttons. Event editing, date moves, cancel and collision protection were implemented. Labels now include “Create Sprint” and “New Sprint”; the unsaved warning remains.
8. The user’s newest request: “please use de-DE time and date formatting as forced view. show the special events above the participants.” The assistant loaded the `app-design` and `capability-router` skills, inspected the relevant files and browser pages, and has **not yet edited anything for this request**.
</history>

<work_done>
- `packages\frontend\src\App.tsx`: replaced the starter view with the interactive planning page. It still stores all sprint/event/capacity state only in React memory.
- `packages\frontend\src\lib\sprint-planning.ts`: added date enumeration, next-sprint suggestions, capacity summation and weekday fill logic.
- `packages\frontend\src\App.spec.tsx` and `packages\frontend\src\lib\sprint-planning.spec.ts`: added focused interaction and calculation tests.
- `packages\frontend\src\Root.spec.tsx`: updated auth-gate assertions for the new page while preserving authentication coverage.
- `packages\frontend\src\global.css`: added font inheritance for native form controls.
- `_docs\app-requirements.md`: records the planning requirements and revised MVP access boundary.
- `_docs\todos.md`: tracks missing shared persistence, group membership, event types and access/concurrency verification.
- `rayfin\rayfin.yml`: data service enabled with MSSQL. The starter `Item` remains registered; it is **not** the real sprint model.
- Before the latest request, typecheck, build, lint and all **82 tests** passed. Event editing was also exercised in a separate browser page.
- Current Git branch: `feature/mvp`, one pre-existing commit ahead of `origin/feature/mvp`; multiple files are modified/untracked. Do not commit unless the user asks.
- The latest requested localization and section reorder remain unimplemented and untested.
</work_done>

<technical_details>
- The local development session is detached and running as `sprint-planning-dev`; the app is at `http://localhost:5173`.
- Two shared browser pages exist:
  - `feec53b3-4a7d-4bd2-a923-b24fca313d04`: currently empty.
  - `202fe969-ea90-425f-9bdb-76fec46aed24`: active and currently contains a user-created **unsaved** sprint. Do not manipulate or reload it for testing. Editing the React component can trigger Vite hot refresh and potentially erase its in-memory state. Before making changes that may reset it, obtain the user’s permission to lose the current entries or let them record them. Their earlier approval to lose entries applied to the previous task, not necessarily this one.
- Current date state and event keys use ISO `YYYY-MM-DD`; retain this internally for sorting, overlap checks, event selection and date-only correctness.
- Current visible date issues in `App.tsx`:
  - `weekdayFormat` uses `en-GB`.
  - Sprint form uses native `type="date"` controls; the displayed format depends on browser/OS locale. Merely adding `lang="de-DE"` does not reliably force display.
  - Sprint selector and summary display ISO dates.
  - Event date select, event list and edit status display ISO dates.
  - Grid headers use `date.slice(5)` (MM-DD), and accessible cell/edit labels use ISO dates.
  - Number formatting already uses `Intl.NumberFormat('de-DE')`.
  - No time values or time inputs currently exist; do not invent them. Ensure future time presentation uses de-DE when introduced.
- For forced date presentation, use explicit de-DE formatting (`DD.MM.YYYY` and German weekday labels) with UTC-safe handling of date-only values. Address the native date input’s locale dependence without silently losing date selection/validation UX; an explicitly formatted input with validation and an accessible picker is one possible approach. Preserve unambiguous ISO internal values and reject invalid dates rather than normalizing them silently. Test leap days, invalid dates and browser locale independence.
- `Special Events` is currently a `<details>` block below the participant-entry form inside the Daily Capacity section. Move it above that form while preserving its edit and collision behavior.
- Event edits can change date, name and suggestion, preserve participant entries, and reject moving to an already occupied date. Event suggestions remain placeholders and are excluded from bulk fill.
- The UI clearly warns that entries disappear on refresh, membership/event types/autosave are not connected. Do not remove the warning or imply the app is production-ready.
- The installed Rayfin Entra connector is experimental and unavailable for new authoring. Installed docs say all workspace members receive app run access by default; group-only sharing must be verified, including direct API access.
- Shared persistence, autosave, membership/effective-date integration, server-side concurrency-safe overlap and capacity uniqueness enforcement are not implemented. Do not use the owner-only `Item` as if it were the shared sprint model.
- Project `AGENTS.md` requires TIMOCOM’s `_docs\design-guide.md`, which takes precedence over generic app-design font/theming guidance. Preserve `Root.tsx` authentication gate and protected hosting.
- The design guide currently says tables use ISO dates, but the latest explicit user request supersedes that presentation choice. Update the directly related design-guide wording to de-DE date formatting if appropriate; it is under `_docs`, not the repository’s `**/Documentation/**/*.md` instruction pattern.
- `npm run build` uses `tsc -b --noCheck`; run `npm run typecheck` separately. Project final validation order is typecheck, build, lint, tests, applicable validators, browser checks; persistence validation is not possible for the current unsaved page.
- A previous attempt to run `npx rayfin dev status` unexpectedly started a second dev server rather than reporting status. It was stopped and the intended server restored. Use the documented `npx rayfin up status --json` for read-only deployment/service status.
- Windows commands/tools use backslash paths. Response links to workspace files use absolute forward-slash paths.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\App.tsx`
  - Main page; all date rendering, form inputs and section ordering are here. Read in ranges because it exceeds 20 KB.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\App.spec.tsx`
  - Current sprint/event interaction tests. Existing tests use ISO values for native date controls and ISO accessible names; update them consistently when presentation changes.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\lib\sprint-planning.ts`
  - ISO date validation and date enumeration. Preserve date-only arithmetic and existing behavior.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\lib\sprint-planning.spec.ts`
  - Existing leap-day, date-range, fill and capacity tests; add focused localization/validation cases as needed.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\design-guide.md`
  - TIMOCOM visual conventions and existing de-DE number locale; date wording needs reconciling with the user’s new request.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\todos.md`
  - Open work and known blockers; preserve unrelated entries.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\rayfin\rayfin.yml`
  - Data service enabled; auth and protected hosting must remain intact.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\AGENTS.md`
  - Project-specific implementation and validation rules.
</important_files>

<next_steps>
1. Ask the user for permission before an update that could erase the unsaved sprint currently open in the active browser page. Do not reuse that page for test interactions.
2. Implement forced de-DE display across all currently visible dates and weekday labels, preserving ISO internal date keys and correct date-only arithmetic. Ensure date inputs are consistently displayed and validated independently of browser locale; preserve usable selection/input behavior.
3. Move the Special Events block above the participant-entry block. Keep existing event edit, collision and capacity-preservation logic intact.
4. Update the design guide’s date-format rule to match the explicit request. Add focused tests for German date input/display, invalid dates, year/leap boundaries and section order; update existing event tests and accessible names as appropriate.
5. Run typecheck, build, lint and tests serially. Validate in a **new browser tab** with a non-German browser locale if possible, checking formatted inputs, dates, weekday labels, event editing and section order. Do not use real or invented persistent data.
6. Report the completed UI changes and tests concisely. Keep the warning and clearly state that the app is still unsaved if relevant; do not commit or deploy.
</next_steps>