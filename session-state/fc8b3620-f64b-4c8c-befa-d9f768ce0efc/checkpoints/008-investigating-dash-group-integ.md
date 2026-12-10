<overview>
The user is building a Fabric app called Sprint Planning in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`. The current request is to use the Entra group `PBI_AreaData_Admin` temporarily for DASH testing and automatically add its members as participants when a sprint is created.
</overview>

<history>
1. Built planned capacity, actual capacity, sprint closure and story-point forecasts using Rayfin. Data is saved in the approved feature-workspace backend.
2. The user asked for traceable commits and a push. Changes were split into six commits for data models, persistence, actual capacity, forecasts, the planning interface and documentation, then pushed to `feature/mvp`.
3. The user asked to rename the calculation factor to velocity and make long daily-capacity grids scroll horizontally.
   - Updated user-facing labels while preserving the calculation and stored fields.
   - Fixed horizontal scrolling in both planned and actual grids, including keyboard access.
   - Typecheck, build, lint and all 107 tests passed. Browser checks confirmed scrolling, including a simulated 62-column grid at mobile width.
   - Committed and pushed as `5d35083`.
4. The user asked what was next. Analysis-ticket tracking was recommended; DASH access, concurrent editing and approved corrections were identified as release blockers.
5. The user selected `PBI_AreaData_Admin` as the temporary DASH test group and requested automatic participant population from its members.
   - Investigation started; no code or configuration changes have been made for this request.
   - The assistant said it would check secure group membership and access support.
</history>

<work_done>
Completed and pushed:
- Velocity terminology and horizontal scrolling in both capacity grids.
- Documentation clarifies that velocity is measured in story points per person-day, not per sprint.

Current investigation:
- Loaded the `capability-router`, `rayfin`, `data-modeling` and `functions-capability` skills.
- Read the project instructions, Rayfin permissions and known-limitations docs, app configuration, and relevant Functions guidance.
- Confirmed the repository was clean on `feature/mvp`.
- `npx rayfin connector types --json` lists five supported connector types; none is an Entra group-membership connector.
- Rayfin is signed in, but Azure CLI and Azure Functions Core Tools were not found on PATH.
- No group identity, membership, effective access, Graph permissions or supported end-to-end implementation has yet been verified.
</work_done>

<technical_details>
- Approved feature workspace: `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578`, ID `57988e29-1246-408c-b173-8c2383643747`; backend item `sprint-planning`. Do not deploy to SQA or PRO without separate approval.
- The user states `PBI_AreaData_Admin` contains only DASH and is acceptable for testing, but it serves another purpose and will later be replaced. Do not treat its name as proof of group ID, membership or effective permissions.
- Existing sprint entities use `@authenticated('*')`. This does **not** by itself restrict direct data API access to the named group.
- Installed Rayfin permissions documentation describes built-in `anonymous` and `authenticated` roles and standard claims `sub`, `email` and `role`; it does not establish a direct Entra-group policy.
- Installed Fabric data-app documentation says all workspace members receive “Run and interact” permission by default. Sharing the app with the named group alone would therefore not prove that other workspace members are excluded. Verify app, workspace and direct API access before claiming restriction.
- Installed Rayfin 2.0.1 connector catalog exposes no Entra connector. Earlier project notes state its Entra connector was experimental and unavailable for new authoring.
- Rayfin Functions can call external resources with platform-provided audience-scoped tokens. Installed guidance says deployed Functions use the app identity, currently the Fabric app item owner, and that identity needs the external resource’s permissions. It permits custom audience strings, but Microsoft Graph token issuance and sufficient group-read permissions have **not** been verified.
- Functions are currently disabled. The Functions pack is documented, but do not apply it until the Graph identity/permission approach and prerequisites are understood. Its skill requires generated types via an approved local development session and Azure Functions Core Tools.
- Previous requirements also describe handling membership changes during existing sprints while preserving historical entries and effective participation dates. The latest explicit request specifically asks to populate members when creating a sprint; do not silently claim ongoing synchronization.
- The current feature environment is test-only, with one editor at a time. Server-side concurrency, overlap and closure enforcement remain release blockers.
- The local app has been running at `http://localhost:5173/`; earlier browser tests used a separate page to avoid disturbing user input. Do not modify the user’s existing test records during investigation.
- Last known Git state was clean and synchronized with `origin/feature/mvp` at commit `5d35083`.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\App.tsx` — sprint creation currently starts with an empty participant list and manually adds participants.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\lib\planning-storage.ts` — persisted sprint and participant records and autosave.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\data\src\SprintParticipant.ts` and other sprint entities — current `@authenticated('*')` permissions.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\rayfin\rayfin.yml` — Fabric auth and MSSQL data enabled; Functions disabled.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\app-requirements.md` and `_docs\todos.md` — current access, participant-history and release-blocker requirements.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\node_modules\@microsoft\rayfin-guide\assets\docs\data\permissions.md` — supported data authorization roles and claims.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\node_modules\@microsoft\rayfin-guide\assets\docs\app-backend\index.md` — Fabric workspace and item permission behavior.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\node_modules\@microsoft\rayfin-guide\assets\docs\functions\index.md` and `functions\connections\index.md` — Functions application identity and resource-token guidance.
</important_files>

<next_steps>
1. Continue checking a supported Microsoft Graph/Entra route to resolve the exact group and enumerate members, including least-privilege permissions, pagination, direct versus nested membership and the runtime identity. Do not expose tokens or group-member data in logs.
2. Establish whether the existing app identity can obtain and use a Graph-scoped token and whether access is already granted. Avoid making permission grants or remote configuration changes without appropriate approval.
3. Separately determine how to enforce the group restriction for app and direct API access, accounting for workspace members’ default run access. Do not substitute a frontend-only check.
4. If required identity, permissions or tooling are unavailable, explain the concrete blocker and use the structured question tool to obtain the necessary user decision or assistance. Do not invent a roster or imply the group restriction works.
5. If a supported route is confirmed, implement automatic population for newly created sprints, preserve existing sprint participants and surface membership lookup failures explicitly. Add focused tests and follow the project’s validation sequence.
6. Obtain confirmation before any new remote workspace write or deployment; do not deploy to SQA/PRO.
</next_steps>