<overview>
The user wants the Sprint Planning Fabric app repository set up for isolated feature development: each feature branch gets a Fabric workspace, PRs target SQA, and an approved SQA version is promoted to PRO. Implementation is in progress; preserve uncommitted changes and do not claim the automated release is ready until Azure DevOps policies, identity, approvals, locking, and real deployments are verified.
</overview>

<history>
1. The Rayfin app was scaffolded at `C:\Users\t7n2\Documents\DASH_Sprint_Planning`, with separate DEV, SQA and PRO Fabric workspaces. The blank app was deployed to PRO; SQA had not been deployed.
2. The user initially chose `DEV` as the Git source-of-truth because `master` is protected. Workflow changes were committed and pushed as `fd52a75`.
3. The workflow then evolved to feature branches created from SQA, merged into DEV for testing, then PR’d to SQA, followed by separate PRO approval. Draft scripts and pipelines for that flow were implemented but **not committed** on `Testing-branch-policies`.
4. The user proposed replacing shared DEV with a feature workspace per branch, referencing a diagram: feature branch → optional isolated feature workspace → PR/review → SQA → approved PRO. Research confirmed Fabric workspaces can be created through the REST API, while Fabric Git integration is optional and does not automatically sync subsequent changes.
5. The user asked to implement that approach and create SQA, PRO and an MVP feature branch for direct testing. They confirmed:
   - Bootstrap SQA and PRO from the reviewed current setup; the initial PRO branch must **not** be claimed to reflect the live deployment.
   - PRO should track the SQA commit **after** successful approved PRO deployment.
   - Provision an MVP feature workspace when the existing capacity is active, using their identity; do not resume capacity without separate approval.
6. The previously inactive capacity `fabriccapacitydataanalytics1`, ID `4836b0f7-b978-471a-be55-20b28dcae631`, was subsequently checked and is **Active**. No feature workspace has yet been created.
</history>

<work_done>
Current Git branch: `Testing-branch-policies`, tracking `origin/Testing-branch-policies`. Its HEAD is `d632efb`, an existing empty “First Test commit” on top of DEV `fd52a75`. The worktree contains substantial uncommitted changes from the preceding workflow task and this pivot; preserve and integrate them.

Previously, typecheck, build, lint, 71 frontend tests and 7 tooling tests passed for the DEV-based draft. Pipeline YAML parsed. Those tests have **not** been rerun after the feature-workspace pivot, and current tooling tests are now stale/broken because they still import deleted DEV-gate code.

Changes so far for the feature-workspace pivot:
- `tools/branches.mjs`: retains `RELEASE_BRANCH = 'SQA'`, adds `PRODUCTION_BRANCH = 'PRO'`, removes `SOURCE_BRANCH = 'DEV'`; deployment guard allows SQA only.
- `tools/stages.mjs`: old DEV entry renamed `legacyDev` so its ID remains protected.
- `tools/pr.mjs`: PRs now target SQA directly, require a `feature/` branch and delete the source branch after SQA merge.
- `.azure-pipelines/pr-validation.yml`: removed DEV ancestry gate; retains standard validation steps.
- Removed the newly created `.azure-pipelines/dev-validation.yml` and `tools/verify-sqa-pr.mjs`.
- Added `.azure-pipelines/feature-validation.yml`, triggering on `feature/*`, with existing validation steps.
- `.azure-pipelines/templates/deploy-steps.yml`: before PRO deploy, fetches PRO and checks it is an ancestor of the SQA commit; after successful deploy pushes `HEAD` to PRO. The release pipeline remains disabled and unverified.
- `.gitignore`: ignores `rayfin/.feature-workspaces.json`.
- `tools/deploy.mjs`: deployment only from SQA; CI verifies exact source commit and frozen release version. Removed unsafe service-principal secret command arguments. Local deployments attempt to restore the previous workspace instead of DEV. PRO tag checks were added.
- Added `tools/feature-workspace.mjs`: derives a deterministic workspace name and branch description, stores branch→workspace UUID in ignored local state, forbids SQA/PRO/legacy DEV IDs, and, when `RAYFIN_TOKEN` is available, lists/validates or creates a workspace on the configured capacity through Fabric REST. Supports explicit binding with `npm run feature:bind -- <workspace-id>`.
- Added `tools/feature-dev.mjs`: resolves the current `feature/...` branch workspace and starts installed Rayfin CLI with explicit `--workspace-id`.
- `package.json`: `npm run dev` now invokes `feature-dev.mjs`; adds `feature:workspace` and `feature:bind`.

Most recent action was adding the workspace scripts. They have not been tested or reviewed. `_docs/workflow.md`, `_docs/todos.md`, `AGENTS.md`, and `tools/branches.test.mjs` still describe or test the superseded DEV workflow and must be updated.
</work_done>

<technical_details>
- Workspace IDs:
  - Legacy DEV: `3ff18308-bdcf-452c-be34-16cee77ffebe`.
  - SQA: `7a8a24e6-f1ca-48df-b756-b872cdb20fea`.
  - PRO: `d4ba2590-c374-4ea1-86ca-bad1d7aa2cbd`.
- Suggested MVP Git branch is `feature/mvp`. For the implemented naming scheme its SHA-256 suffix is `63eca96578`, so its workspace name is `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578` and description is `Sprint Planning feature workspace for branch feature/mvp`.
- Fabric workspace creation requires permission to create workspaces and Contributor/Admin permission on the capacity. The current user approved provisioning on the existing capacity, but the generic Fabric API update tool requires confirmation of **each exact request**. Ask the user to confirm the exact name, capacity and request before calling it.
- Fabric Studio tools can create a workspace using the user’s signed-in Fabric identity. The endpoint schema was obtained for `POST /v1/workspaces`: body `{displayName, description, capacityId}`. The user’s normal Rayfin login token is not exposed as a documented reusable token; Azure CLI and Fabric CLI were not found on PATH. Thus automatic provisioning through the new Node script needs `RAYFIN_TOKEN`; for the MVP, create the workspace through the Fabric tool and bind its returned ID locally. This limitation must be explicit, not disguised as working CI provisioning.
- `rayfin dev` applies remote state, so before running it: read/follow the `app-deployment` and `app-validation` skill contexts, preview the operation, and obtain confirmation of the **exact feature workspace**. Never use `--force`.
- The Rayfin CLI docs show `rayfin dev --workspace-id` selects a Fabric workspace; `rayfin up switch --workspace-id` switches a recorded deployment. `.env`, `.deployments.json` and frontend `.env.local` are ignored, mutable local state. Verify in practice that switching targets does not accidentally use the old DEV or PRO backend.
- An earlier DEV session failed with `CapacityNotActive`; the capacity has since become Active. The old server was stopped, and a restart failed before capacity became active. There is currently no confirmed running dev server.
- Node `v24.22.3`, npm `11.19.1`, Rayfin `2.0.1`. Existing frontend app is still the blank authenticated starter. Dark-mode toggle and team review are tracked in `_docs/todos.md`.
- `.azure-pipelines/deploy.yml` remains `trigger: none`: it is a draft with one release stage, intended SQA environment exclusive lock, a `ManualValidation@1` PRO approval, and same commit/frozen version. CI identity, token refresh, actual lock behavior, release ordering, rollout/rollback, signed-in SQA testing and tag/push behavior are unverified. Keep it disabled until verified.
- A PRO branch update after deployment requires a CI build identity allowed to push to PRO, but protections should prevent other direct writes. The existing PRO push occurs after `tools/deploy.mjs`, which creates the PRO tag; if the branch push fails, production may be deployed/tagged but PRO not updated. Document/review this failure mode and avoid promising atomicity.
- Fabric Git integration is not required for Rayfin app source and does not auto-sync after initial connection. Feature workspace cleanup should not blindly delete workspaces or data.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\tools\feature-workspace.mjs`: newly written branch→workspace naming, local binding and token-based Fabric REST provisioning. Review for input validation, response handling, token secrecy, idempotency, state corruption, ownership/capacity checks, and correctness.
- `...\tools\feature-dev.mjs`: newly written feature workspace resolution and Rayfin startup. Test that reserved branches and protected workspace IDs fail closed.
- `...\tools\branches.test.mjs`: stale tests still reference deleted `verify-sqa-pr.mjs` and DEV ancestry; replace with focused tests for new behavior.
- `...\tools\deploy.mjs`, `...\tools\stages.mjs`, `...\tools\branches.mjs`: release safety and workspace target restoration.
- `...\tools\pr.mjs`: SQA PR helper. The Jira warning text and “no fastforward” wording should be corrected.
- `...\.azure-pipelines\feature-validation.yml`, `pr-validation.yml`, `deploy.yml`, `templates\deploy-steps.yml`: pipeline definitions; parse YAML and validate their actual semantics, not just syntax.
- `...\_docs\workflow.md`, `...\_docs\todos.md`, `...\AGENTS.md`: currently stale DEV-based descriptions; rewrite for feature workspaces, SQA/PRO branches, identity and unverified state. Keep all open points in `_docs\todos.md`.
- `...\package.json`, `...\.gitignore`: new commands and ignored local workspace mapping.
</important_files>

<next_steps>
1. Review the just-added scripts before proceeding. In particular:
   - `readState` currently trusts arbitrary JSON values; add proper type guards and prevent duplicate or malformed mappings.
   - Explicit `feature:bind` currently accepts any nonreserved UUID without verifying the workspace is truly the intended branch workspace. Strengthen this or clearly require explicit verification; never silently target an unrelated workspace.
   - Check the Fabric list/get response contract (`description`, `capacityId`, pagination). Handle concurrency/conflict explicitly, and do not log response bodies or tokens.
   - Confirm npm argument forwarding cannot override `--workspace-id` to SQA/PRO; `feature-dev.mjs` currently appends arbitrary user args after its explicit ID, potentially allowing another `--workspace-id`, `--workspace` or `--provider`. Fail closed for target-altering flags.
   - Ensure local workspace state is scoped per branch and does not accidentally reuse stale workspaces after branch deletion/recreation.
2. Replace DEV-based tests with focused mock Fabric API and real Git graph tests: deterministic branch names, branch validation, reserved workspace rejection, create/reuse, mismatch and API errors, no token leakage, explicit target override rejection, SQA PR validation and PRO release guards. Verify syntax and run tooling tests.
3. Update workflow docs, todos and AGENTS instructions for the new design. Explain token-based automatic provisioning versus manual MVP binding, feature workspace lifecycle, SQA PR policy, approved PRO pointer, and disabled/untested release pipeline.
4. Re-run `npm run typecheck`, `npm run build`, `npm run lint`, `npm test`, `npm run test:tools`, and parse YAML. Do not install packages unless required by a missing dependency or manifest change.
5. Create and commit the reviewed setup on the existing `Testing-branch-policies` branch, preserving its existing empty user commit. The user explicitly approved bootstrapping from this reviewed setup and creating branches. Create SQA and PRO from the reviewed setup and `feature/mvp` from SQA, ensuring no existing remote branch is overwritten; push the requested branches if permitted. Initial PRO is only a bootstrap, not evidence of live state.
6. Ask for explicit confirmation of the exact MVP workspace request, then create it through Fabric using the already-described `POST /v1/workspaces` schema on the existing active capacity. Verify the returned workspace, bind it to `feature/mvp`, and preview before starting `npm run dev`; obtain exact target confirmation for the remote Rayfin write. Verify the signed-in app in a browser if startup succeeds.
7. Do not register/enable live release automation or claim end-to-end readiness without CI identity, branch policies, approvals, lock, and controlled SQA/PRO trials. Report any blocked steps honestly.
</next_steps>