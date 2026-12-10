<overview>
The user is building the Sprint Planning Fabric app in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`. The current request is to document that mid-sprint participant synchronization is deferred until after the MVP, then begin securing access for the temporary DASH group. Work must preserve existing test data and avoid unapproved remote permission changes or deployment.
</overview>

<history>
1. Implemented analysis-ticket tracking in Actual Capacity:
   - Supports manually entered completed Jira tickets, optional manual points, frozen planning velocity, and equal-split estimates.
   - Committed separately as `de79997`. The feature backend schema was applied, but the updated frontend was not deployed.
   - Tested ticket create, reload, edit, delete, frozen velocity, and persisted estimation after sprint closure against the approved feature backend. Temporary test records were removed.

2. Updated the interface:
   - Replaced “Team Capacity” with a larger “Sprint Planning” heading and moved the TIMOCOM logo into the header.
   - Added the configured version to the footer; local development shows “Version: not set.”
   - Release version is calculated from Git tags and conventional commits by `tools\version.mjs`; `tools\deploy.mjs` injects `VITE_APP_VERSION`. The deployment pipeline remains unverified.
   - Added a todo to verify SQA and PRO show the same calculated version, and committed the interface changes as `43ecd53`. Nothing was pushed.

3. Fixed Actual Capacity losing its selected sprint on tab changes and clarified analysis wording:
   - Kept the Actual Capacity component mounted but hidden while Plan Capacity is active, preserving selection and unfinished inputs during the page session.
   - Explained manual Jira entry, frozen velocity, calculation, warnings, and how manual versus estimated points affect future velocity.
   - Renamed fields to make completed ordinary-story points explicitly exclude analysis.
   - Typecheck, build, lint, Functions validation, and all 115 tests passed. A read-only browser check confirmed a closed sprint remains selected across tab changes.
   - These changes remain uncommitted and must not be overwritten.

4. Assessed remaining MVP work:
   - Access restrictions for both app and direct API.
   - Concurrency-safe saving and sprint overlap enforcement.
   - Automatic participant population from the DASH group.
   - Server-enforced closure and approved corrections.
   - Centrally managed event types.
   - Validation of velocity and analysis calculations with DASH.
   - The user explicitly deferred automatic mid-sprint joiner/leaver synchronization and participation-date-aware checks until after the MVP.

5. Current request: “update the requirements doc with that. and then start the next step.”
   - Updated requirements and todos to record the deferral.
   - Began read-only investigation of current access and group authorization.
</history>

<work_done>
Modified, uncommitted files:
- `_docs\app-requirements.md`: deferred automatic mid-sprint membership updates, preserved-history handling, and effective-date-aware missing-entry checks until after the MVP. MVP missing-entry confirmation now explicitly covers sprint weekdays.
- `_docs\todos.md`: removed effective-date checks from the release-blocking closure item and added an explicit post-MVP membership synchronization item.
- `packages\frontend\src\App.tsx`, `ActualCapacity.tsx`, `AnalysisTickets.tsx`, `App.spec.tsx`, `ActualCapacity.spec.tsx`: previous tab-selection and wording changes described above.

Access investigation:
- Confirmed the feature workspace contains the `sprint-planning` AppBackend.
- All sprint entities currently use `@authenticated('*')`; this alone does not restrict data to the named group.
- Static hosting is protected; Fabric authentication is enabled; Functions are enabled with application authentication.
- Fabric administrative API attempts to list workspace and item access details both failed with “The caller does not have sufficient scopes to perform this operation.” Those endpoints require Fabric administrator or service principal access and delegated `Tenant.Read.All` or `Tenant.ReadWrite.All`.
- No permissions, remote settings, or data were changed during this access investigation.
</work_done>

<technical_details>
- Approved feature workspace: `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578`, ID `57988e29-1246-408c-b173-8c2383643747`; AppBackend `sprint-planning`, ID `b55e37ee-d0a6-4724-93be-0daf33c328ba`. Do not deploy to SQA or PRO without separate approval.
- The user chose `PBI_AreaData_Admin` as a temporary test group; its exact Entra object ID, actual membership, and effective access are unverified. It will later be replaced.
- Installed Rayfin 2.0.1 guidance states that workspace members receive Fabric app “Run and interact” permission by default. Sharing only with the group therefore does not prove that other workspace members are excluded. Verify workspace, app, and direct API access before claiming enforcement.
- Installed Rayfin permission docs describe authenticated/anonymous roles and standard claims. `@authenticated('*')` grants CRUD to authenticated callers that reach the data API; it is not a DASH-specific policy.
- Installed guidance describes dynamic claims as a possible server-side entitlement mechanism, but:
  - It is not enabled in the project.
  - Regional backend support must be verified; if unavailable, base-only claims are minted.
  - Provider execution precedes token issuance and has no ordinary data client or connection bindings. Entitlement source, Graph token issuance, permissions, and direct API enforcement remain unverified.
  - Existing tokens reflect changes only after refresh or expiry; tests must account for revocation.
  - Do not enable or rely on dynamic claims without reading the matching skill and versioned docs and verifying support.
- Microsoft Graph transitive group membership can enumerate nested members, but Graph is not inherently required for basic Fabric app access control. Its `GroupMember.ReadBasic.All` least-privileged scope and whether user names are available must be assessed against the actual identity and scenario.
- The feature workspace is test-only; the user previously approved one editor at a time. Server-side concurrency and closure enforcement remain release blockers.
- Latest browser check showed initial transient 401 responses, but a subsequent reload loaded successfully without failed responses; no access restriction should be inferred from this.
- `git describe` previously showed no release tag; `npm run version:next` computed `0.1.0` from committed history at `de79997`. It is only a proposed release version.
- Previous commit `5653c9b` has a typo in its Copilot co-author email; do not amend without explicit permission.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\app-requirements.md` — current MVP and deferred participant requirements; edited in this turn.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\todos.md` — authoritative open-item list; edited in this turn.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\data\src\` — sprint entity definitions and current `@authenticated('*')` permissions.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\rayfin\rayfin.yml` — auth, protected hosting, data, and Functions configuration.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\App.tsx`, `ActualCapacity.tsx`, `AnalysisTickets.tsx` — uncommitted selection and wording changes; preserve them.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\node_modules\@microsoft\rayfin-guide\assets\docs\data\permissions.md` — version-matched data policies.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\node_modules\@microsoft\rayfin-guide\assets\docs\app-backend\index.md` — app/workspace permission behavior.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\node_modules\@microsoft\rayfin-guide\assets\docs\auth\dynamic-claims.md` — possible entitlement mechanism and limitations.
- `C:\Users\t7n2\.copilot\session-state\fc8b3620-f64b-4c8c-befa-d9f768ce0efc\checkpoints\008-investigating-dash-group-integ.md` — earlier group integration investigation.
</important_files>

<next_steps>
1. Continue the **read-only access investigation**. The Fabric admin APIs were blocked by insufficient scopes. A browser-based inspection of the feature workspace’s Manage Access UI was considered as an alternative; first locate and use the appropriate browser capabilities. Do not change access without confirming the impact and approval.
2. Establish the exact group identity and effective workspace/item access if possible. Avoid exposing member lists or tokens. Do not assume a group name proves membership or permissions.
3. Determine a supported server-side enforcement approach and test unauthorized direct API access. Avoid a frontend-only check. If dynamic claims are considered, invoke its skill and confirm regional support, trusted entitlement source, identity, token refresh/revocation, and failure behavior before implementing.
4. The user was previously told an authorized and an unauthorized test account would be needed. If effective permission details or test identities require assistance, ask the user a focused structured question, explaining the admin-scope blocker.
5. Preserve the uncommitted tab-selection changes. Do not commit or push unless requested. Documentation-only deferral needs no test rerun; the preceding UI changes already passed the full checks.
</next_steps>