<overview>
The user is building the Sprint Planning Fabric app in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`. The current request is to research Microsoft’s recommended app/group access approach, commit the previous work separately, and implement analysis-ticket tracking in Actual Capacity.
</overview>

<history>
1. The user selected `PBI_AreaData_Admin` as a temporary DASH test group and requested automatic sprint participants, including nested-group users.
   - The Functions scaffold was enabled in the feature workspace, but group lookup and access restrictions were not implemented.
   - The user deferred verification of the app identity and Microsoft Graph permissions.

2. The user questioned whether Graph is necessary for access control and asked for Microsoft research.
   - Microsoft documentation confirms Fabric handles app-item access and Rayfin handles authentication and data policies. Graph is a possible separate route for **enumerating group members**, not inherently necessary merely to restrict app access.
   - Effective workspace, app, and direct API permissions still need verification.

3. The user asked to commit the current state separately and build analysis tracking.
   - Created commit `5653c9b` for DASH requirements and `269e1f7` for the Functions scaffold. Neither was pushed.
   - The first commit accidentally has `users.nply.github.com` in its co-author trailer rather than `users.noreply.github.com`. Do not amend without explicit permission.
   - The user chose to freeze velocity during planning and approved applying additive schema changes to the existing feature workspace.

4. Implemented the analysis workflow locally, ran static checks, and applied the new database tables to the approved feature backend.
   - Most recently opened a separate browser page and confirmed the app loads existing saved planning data after the schema apply.
</history>

<work_done>
Implemented but **uncommitted**:
- New `SprintAnalysisTicket` and `SprintVelocitySnapshot` entities, shared contracts, and schema registrations.
- Persistent completed analysis tickets with Jira key, title, optional manual points, and source (`manual`, `pending`, `estimated`).
- Explicit **Freeze Velocity** action in planning. A frozen velocity can be updated while planning, but is locked once actual capacity is initialized.
- Actual Capacity UI for adding, editing, confirming removal, and resetting manual ticket points.
- Estimate allocation using frozen velocity and actual person-days. Only evenly divisible whole-point allocations are automatically estimated; other situations produce non-blocking warnings.
- Historical velocity includes manual analysis points and excludes automatic estimates.
- Updated requirements and open items.

Validation:
- Typecheck, build, lint, Functions validator, and all **112 tests** passed.
- A dry run confirmed the feature workspace. `rayfin up db apply --json` succeeded without `--force`.
- Schema apply reported an existing `Items.done` default-expression drift as outside Rayfin’s scope; it was skipped, not changed.
- Browser load succeeded after schema apply. Full browser interaction and real persistence create/reload/update/delete validation remain unfinished.
- The frontend was not deployed; the user’s local app runs at `http://localhost:5173/`.

Issues encountered:
- Applying the Functions scaffold initially upgraded some Rayfin dependencies to 2.1.0, causing type errors. Pinned the affected new/client packages to 2.0.1 and reinstalled; checks passed.
- Azure Functions Core Tools 4.17.0 was installed under the session directory, not globally. A temporary Functions development session was stopped; the original user app server was left running.
</work_done>

<technical_details>
- Approved feature workspace: `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578`, ID `57988e29-1246-408c-b173-8c2383643747`; backend item `sprint-planning`. Do not write to SQA or PRO without separate approval.
- Existing app entities use `@authenticated('*')`; this alone does not demonstrate DASH-only access. Fabric app **Run and interact** covers app use and backend API invocation, but all workspace members receive it by default. Review effective permissions and test unauthorized direct API access before claiming restriction.
- Microsoft sources:
  - https://learn.microsoft.com/en-us/fabric/apps/overview
  - https://learn.microsoft.com/en-us/fabric/apps/share-app
  - https://learn.microsoft.com/en-us/fabric/apps/data-permissions
  - https://learn.microsoft.com/en-us/graph/api/group-list-transitivemembers?view=graph-rest-1.0
- Graph transitive-member listing is a possible roster source and documents `GroupMember.ReadBasic.All` as its least-privileged permission; runtime token issuance and permissions remain unverified. Do not claim Graph is required for basic app access.
- Frozen velocity is stored as exact numerator/denominator strings. `estimatePoints` uses integer arithmetic for mathematical rounding.
- A sprint’s estimated overall output is rounded frozen velocity × actual person-days. Ordinary-story points and manual analysis points are deducted before equal distribution. Estimates are saved when closing. Warnings do not block closure.
- Existing sprints without a frozen velocity can still use manually assigned analysis points. The existing app’s UI-only closure and single-editor test limitations remain release blockers.
- The current `helloWorld` Functions registration is scaffold-only; no group integration has been deployed.
- Existing sprint records belong to the user. Do not modify them during testing; create clearly identifiable test records and clean up only those records.
- Applicable project guidance: `AGENTS.md`, retained `data-modeling`, `app-validation`, `functions-capability`, `app-deployment`, `crud-ui`, `app-design`, and `rayfin` skills. Before additional remote writes, follow deployment guidance and the approved target.
</technical_details>

<important_files>
- `packages\frontend\src\ActualCapacity.tsx` — integrates analysis tickets and allocates estimates when closing.
- `packages\frontend\src\AnalysisTickets.tsx` — ticket form, list, edit, remove confirmation, and reset controls.
- `packages\frontend\src\lib\analysis-allocation.ts` — allocation and non-blocking warning logic.
- `packages\frontend\src\lib\planning-factor.ts` — historical velocity and exact frozen-rate calculation.
- `packages\frontend\src\PlanningFactor.tsx` — freeze/update velocity UI.
- `packages\frontend\src\lib\planning-storage.ts` — loads and saves tickets and snapshots, including ticket deletion.
- `packages\data\src\SprintAnalysisTicket.ts` and `SprintVelocitySnapshot.ts` — new persisted entities.
- `packages\shared\src\index.ts` and `packages\data\src\index.ts` — contracts and entity registration.
- `packages\frontend\src\lib\analysis-allocation.spec.ts`, `planning-factor.spec.ts`, `planning-storage.spec.ts`, and `ActualCapacity.spec.tsx` — focused coverage.
- `_docs\app-requirements.md` and `_docs\todos.md` — current behavior, limitations, and pending work.
- `rayfin\rayfin.yml` and `packages\functions\` — committed Functions scaffold; group integration remains pending.
</important_files>

<next_steps>
1. Finish browser validation in the separate page `f7fdbfbc-585d-4fd1-8474-8da06e06e0a6`, without disturbing the user’s shared page or existing records. Check Actual Capacity UI, responsive/keyboard behavior, errors, and the freeze workflow.
2. Perform real feature-backend persistence tests for analysis tickets and frozen velocity: create, reload, edit, delete, and verify deletion after reload. First establish a safe cleanup method for any dedicated test sprint; do not delete user records.
3. Investigate and fix any failures; rerun affected checks. Update the open item if runtime validation succeeds.
4. Decide whether the user’s request to commit the “current state” covers the newly implemented feature; the prior groundwork is already committed separately. Do not push unless requested.
5. Provide the Microsoft research conclusion with source links, clearly distinguishing access control from membership enumeration, and report the actual implementation/validation status and any remaining blockers.
</next_steps>