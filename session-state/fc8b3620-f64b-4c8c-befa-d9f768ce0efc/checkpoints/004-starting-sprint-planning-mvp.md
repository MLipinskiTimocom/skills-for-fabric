<overview>
The user is building a Fabric app named **Sprint Planning** in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`. They now want the first usable sprint-planning iteration implemented, working iteratively; SQA/PRO deployment automation remains on hold.
</overview>

<history>
1. The repository and feature-workspace workflow were set up previously. The user verified that PR validation blocks completion, another person’s approval is required, and a subsequent push resets approval and reruns validation. The PR was due for reapproval; its current merge status has not been verified.
2. MVP requirements were gathered and documented in `_docs\app-requirements.md`. The user requested an iterative discussion, not extensive speculative edge-case questions.
3. Pipeline checks were investigated from the code. The user explicitly wanted an explanation of what checks run, what they cover, and why. `_docs\pipeline-checks.md` was created, linked from `_docs\workflow.md`, and remaining log verification was tracked in `_docs\todos.md`.
4. The user chose the first app slice: create a sprint, enter planned daily capacity, calculate totals, and eventually show a planning factor. They confirmed:
   - Users can enter capacity individually beforehand or together during planning.
   - Changes autosave with saving/saved/failed states.
   - The app suggests the next sprint name and dates for confirmation.
   - A bulk action fills empty ordinary working-day cells only; it preserves existing values and does not automatically fill special-event suggestions.
5. The user clarified team access: each team has its own Entra group. **For MVP, the DASH group controls general app access; a second team and per-team data separation are deferred.** The user explicitly rejected using synthetic-only data as the approach and wants to build the functionality now.
6. Microsoft and installed Rayfin documentation were consulted: Fabric/Rayfin provides sign-in and server-side data policies, but the reviewed version-matched docs did not establish direct Entra-group claims in row-level policies. The user chose app-level group access for MVP rather than multi-team row isolation.
7. The user supplied the existing DASH access group name: **`PBI_AreaData_Admin`**. Do not assume its membership, object ID, permissions, or that it has been granted access; verify before relying on it.
8. The `data-modeling` capability pack was applied successfully. It enabled the data service and seeded an owner-scoped starter entity. Implementation is otherwise not yet complete.
</history>

<work_done>
Current repository status at the last check:
- Branch: `feature/mvp`, one commit ahead of `origin/feature/mvp`.
- Modified: `_docs\app-requirements.md`, `package.json`, `packages\data\src\index.ts`, `packages\shared\src\index.ts`, `rayfin\rayfin.yml`.
- Untracked: `packages\data\src\Item.ts`.

The one ahead commit was already present when implementation began; do not amend or revert it. The user has not requested a commit for the latest work.

`npm run pack:add -- data-modeling` succeeded:
- Enabled `services.data` and set `dialect: mssql`.
- Updated build scripts.
- Copied three starter files; no preserved-file warning and no dependency changes.
- No remote deployment was performed.

The current starter `Item` entity uses `@role('authenticated', '*', { policy: (claims, item) => claims.sub.eq(item.owner_id) })`; that is **per-user ownership**, not the shared DASH behavior requested. Replace the starter entity, its registration and shared contract with appropriate actual entities, and provide explicit permissions. Do not leave the starter item exposed.

Documentation updates:
- `_docs\app-requirements.md` now records the planning flow, autosave, suggested sprint details, bulk fill, and the Entra group/team interpretation. Review and adjust its current wording carefully: it still states per-team data isolation as an MVP requirement, whereas the user subsequently deferred multi-team separation until after MVP and specified general DASH group access for MVP.
- `_docs\pipeline-checks.md`, `_docs\workflow.md`, and `_docs\todos.md` were previously created/updated; at the most recent status they were clean, indicating changes had been committed outside the assistant’s latest actions. Preserve them.
- No first-iteration application code, tests, browser validation, persistence validation, or deployment is complete.
</work_done>

<technical_details>
## MVP workflow and data

- Initial team: DASH. Users with access collaborate on shared team data; not private per-user rows.
- App-owned sprint records: names and dates. DASH uses two-week Wednesday–Tuesday sprints, named `DASH_nn` with continuous numbering and no annual reset. Suggest the next name/dates based on the previous sprint for confirmation. Sprints for the same team must not overlap.
- Daily planned capacity is per person/day in increments of 0.25 person-days. A person-day is the normal standard, not a daily maximum; weekends can be used. Totals per person and team are calculated from entries.
- Autosave must surface pending, success and failure; never imply unsaved data was saved.
- Bulk fill affects only empty ordinary weekdays, preserving existing entries. Special-event days are visually marked, with centrally defined suggested capacity captured when the event is marked. Suggestions do not auto-fill cells. Changes to event-type suggestions affect only subsequently marked events.
- The Entra group supplies sprint participants. Membership changes during a sprint update participants; prior capacity is retained. The exact mechanism to retrieve members and join/leave effective dates is not established.
- Planned and actual capacity are retained separately; historical calculations use actual values.
- Future slices: actuals, sprint completion, weighted factor, analysis tickets, and approved corrections. Full detailed rules are in `_docs\app-requirements.md`. Do not claim these are implemented.
- For existing completed sprints, changes require approval by a **different** authorized team member, not a PO. Approved corrections update affected forecasts.
- Initial forecast uses the manual fallback factor when no historical sprints exist; later factors use up to five completed sprints, weighted by total eligible points / total actual person-days. The exact storage/location of the fallback factor was not decided; do not invent it.

## Access and security

- The user’s latest instruction supersedes the earlier requirement to implement multi-team row isolation for MVP. MVP should restrict general app access to `PBI_AreaData_Admin`; all authorized users share and edit the DASH records. Per-team group separation is post-MVP.
- **General app access still must be verified**, including direct API access and effective permissions, not merely UI filtering. Do not silently expose real data to all tenant users or claim that a group has been granted access without verification. Fabric app sharing and effective permissions may gate app access; Microsoft warns app sharing does not replace app data policies. Determine what is supported and verify through actual access tests.
- The installed permission docs list built-in claims `sub`, `email`, and `role`; `@authenticated('*')` would grant CRUD to authenticated users admitted by the relevant service, but its exact Fabric app permission boundary must be established.
- The `rayfin-auth-claims` skill was loaded earlier but explicitly says **do not select or suggest dynamic auth claims unless the user explicitly asks for them or the project already enables them**. Neither condition currently holds. Do not propose or implement them as an assumed solution.
- User-supplied group name does not authorize assuming its members or provisioning changes. Group lookup and sharing may require permissions and should not be fabricated.

## Environment and validation

- Current environment is Windows; use backslash paths in tools and commands. The actual app repo is an additional accessible directory, not the current workspace root. Markdown response links must use absolute paths with forward slashes.
- Feature workspace previously provisioned: `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578`, ID `57988e29-1246-408c-b173-8c2383643747`. Do not assume a dev server is still running.
- User said “keep the feature workspace as the target; I won’t deploy to SQA or PRO” in response to a form prompt in which the assistant proposed it, but **do not infer explicit approval for remote deployment**. Before remote writes, preview and obtain explicit confirmation of the exact target. Local `npm run dev` may create or modify remote state; inspect and preview before starting.
- Project instructions in `AGENTS.md` require following the TIMOCOM `_docs\design-guide.md`, which takes precedence over generic app-design font/theming instructions. Preserve protected assets, AuthGate and dynamic sign-in. No mock data without user approval.
- The `app-validation` skill requires serial final checks: `npm run typecheck`, `npm run build`, `npm run lint`, `npm test`, applicable pack validators, browser validation, and create/reload/update/delete persistence checks. Don’t claim completion without actual runtime checks.
- `npm run build` frontend uses `tsc -b --noCheck`, so typecheck is a separate required gate.
- The project’s installed Rayfin documentation is authoritative. `data-modeling` requires reading `known-limitations.md` before entity design (already read), and `data/graphql.md`, `data/permissions.md`, `rayfin-core` decorator/permission docs, and `rayfin-data` docs (read in this segment).
- Rayfin entity constraints: UUID `id`; explicit text maximums on MSSQL; many-to-many requires a join entity; collection `.execute()` returns only one page by default, so paginate for growing data. Entity decorators do not support composite constraints, relevant to sprint overlap and uniqueness; do not rely on client-only checks to guarantee concurrency correctness.
- `crud-ui` skill is loaded and directs copying its `useCrud.ts` and `states.tsx` kit files before using that pattern. Adapt appropriately; do not assume fulfilled wrapper promises prove saves succeeded.
- `app-design`, `app-validation`, `app-deployment`, `crud-ui`, `rayfin`, `rayfin-connectors`, and `rayfin-auth-claims` skills were loaded. `data-modeling` and `capability-router` instructions are retained from prior context. Respect skill applicability and do not deploy automatically.
- Pipeline work stays on hold. The NodeTool deprecation is tracked; do not fix it as part of this app iteration.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\app-requirements.md`
  - Detailed agreed requirements; modified with recent planning interaction. Update MVP access wording to match the user’s latest decision, preserving intended later multi-team separation.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\rayfin\rayfin.yml`
  - Data modeling pack enabled MSSQL data; auth remains enabled and protected hosting remains configured.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\data\src\Item.ts`
  - Newly seeded owner-only starter entity, not suitable for shared sprint data. Replace and remove it when actual entities exist.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\data\src\index.ts`
  - Runtime schema registration; currently registers `Item`.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\shared\src\index.ts`
  - Shared client schema; currently only `ItemRecord`.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\packages\frontend\src\App.tsx`
  - Still renders the starter `EmptyStatePreview`; replace as appropriate while preserving `Root.tsx` AuthGate.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\design-guide.md`
  - Required TIMOCOM blue-gradient header, Segoe UI typography, token-based layouts, accessibility and `de-DE` formatting.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\todos.md`
  - Single list for open points; update relevant status and blockers without losing unrelated entries.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\pipeline-checks.md`
  - Inventory of actual pipeline checks and their limitations; no need to redo pipeline work.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\AGENTS.md`
  - Binding project-specific implementation and validation conventions.
</important_files>

<next_steps>
1. Continue implementing the first sprint-planning iteration, respecting the user’s latest explicit decision: **general access through the DASH Entra group for MVP; multi-team separation later**. Do not ask the user to reconsider synthetic-only data; they already rejected that approach.
2. Correct the documentation’s MVP access wording and record `PBI_AreaData_Admin` as the user-supplied intended group, clearly distinguishing unverified actual permissions.
3. Investigate how the existing group is granted Fabric app access and how participant membership can be obtained, using supported/version-matched tools and permissions. Do not claim verification without evidence. If access or membership cannot be safely established, build only components that don’t misrepresent their functionality, clearly surface the remaining blocker, and do not expose real data broadly.
4. Replace the `Item` starter with appropriate sprint/capacity entities and typed contracts only after deciding a correct shared-access and validation approach. Avoid client-only guarantees for overlap, duplicate entries or autosave races.
5. Build the first usable screen: sprint creation with suggested name/dates, capacity grid, empty-day bulk fill and explicit autosave states, following TIMOCOM design. Avoid inventing participants or sample values.
6. Add focused tests for introduced behavior, then run the applicable serial validation gates. For remote deployment or a dev command that modifies Fabric, preview and obtain explicit confirmation of the feature workspace; do not touch SQA/PRO.
7. Do not commit unless the user requests it.
</next_steps>