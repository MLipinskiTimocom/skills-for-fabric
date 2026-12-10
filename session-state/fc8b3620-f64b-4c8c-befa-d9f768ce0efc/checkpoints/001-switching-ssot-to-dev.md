<overview>
The user is setting up a Rayfin Fabric app, “Sprint Planning,” and its development workflow. The latest request is to treat `DEV` as the source-of-truth branch instead of protected `master`, and make all pipelines and related tooling work with `DEV`. This request has not yet been implemented.
</overview>

<history>
1. Scaffolded the app into `C:\Users\t7n2\Documents\DASH_Sprint_Planning` using Rayfin 2.0.1. Node 24 LTS was installed locally because Node/npm were missing and Rayfin 2.0.1 does not support Node 26.
2. Committed the blank starter. A direct push to `master` was later rejected by Azure DevOps policy, so changes went through branches and PRs.
3. Deployed the blank app manually to the existing Fabric workspace. The CLI reported success and an unauthenticated hosting request returned 401; the signed-in browser experience was not verified.
4. Planned a DEV → SQA → PRO workflow. Created separate DEV and SQA Fabric workspaces, and pointed local `npm run dev` at DEV.
5. Created a design guide based on the “Sales Stages for Sales” Power BI report. The user chose `de-DE` number formatting and a draft dark theme pending DASH team review.
6. Moved project documentation into `_docs` and consolidated open items in `_docs\todos.md`. A separate missing dark-mode-toggle todo was added.
7. Created draft deployment scripts and Azure DevOps pipeline YAML. The user temporarily used the `DEV` Git branch to avoid repeated PRs during setup.
8. The colleague clarified that the team uses Fabric workspace identities. Those are Fabric-managed identities, not directly reusable as Azure DevOps deployment credentials. Automated CI identity selection was deferred; manual deployments should use the user’s Rayfin login for now.
9. Latest user request: **`DEV` is now the source-of-truth branch; all pipelines and related workflow must be adapted to it**, allowing direct work without constant PRs.
</history>

<work_done>
- App repo: `C:\Users\t7n2\Documents\DASH_Sprint_Planning`; Azure DevOps repo `Data-Platform/DASH_Sprint_Planning`.
- `master` contains merged initial setup and design-guide PRs. `DEV` was last observed checked out and pushed with additional pipeline/tooling commits:
  - `f650f4a`: deploy script, versioning, PR helper and pipeline definitions.
  - `caf37b2`: workspace-identity documentation.
- Rayfin dev server was started against the DEV workspace at `http://localhost:5173`; its current process status is unknown.
- The blank app is deployed in PRO. SQA workspace exists but was empty at last check.
- PR-validation commands were simulated in a fresh **Windows** clone: npm ci, typecheck, lint, 71 unit tests, tooling tests and build passed. Azure DevOps YAML has **not** been run or registered.
- SQA deployment script was tested only with a dry run using the user’s login. Neither a real SQA deployment nor the automated deploy pipeline was tested.
- Two upstream template self-tests failed independently of the changes; they are tracked in `_docs\todos.md`.
- No work on the latest `DEV`-as-SSOT request has begun.
</work_done>

<technical_details>
- Fabric workspaces:
  - DEV: `WS_DataAnalytics_Feature_Sprint_Planning_DEV`, ID `3ff18308-bdcf-452c-be34-16cee77ffebe`.
  - SQA: `WS_DataAnalytics_Feature_Sprint_Planning_SQA`, ID `7a8a24e6-f1ca-48df-b756-b872cdb20fea`.
  - PRO: `WS_DataAnalytics_Feature_Sprint_Planning`, ID `d4ba2590-c374-4ea1-86ca-bad1d7aa2cbd`.
  - DEV backend item ID `56b105d6-3108-43aa-9480-1c7a42ee0150`; PRO item ID `1dc48bbc-e10d-4045-a726-b6519b35fc38`. Both workspaces use the same West Europe capacity.
- `rayfin dev` applies declared backend state, so local feature experiments must stay isolated from PRO. `npm run dev` explicitly targets DEV.
- `rayfin/.env`, `rayfin/.deployments.json` and frontend `.env.local` are ignored local deployment state. `rayfin up` can modify tracked `rayfin/rayfin.yml`.
- Fabric Git integration is optional and stores deployable app definitions, not frontend source; syncing is not automatic. The chosen plan was source in Azure DevOps and Rayfin deployments, without Fabric Git integration.
- Existing identities `WS_DataAnalytics_DEV/SQA/PRO` were found as Fabric Contributor principals in central team workspaces; the colleague identified them as **workspace identities**. Fabric manages their credentials. A future Azure DevOps identity method still needs investigation and approval.
- The draft tooling currently assumes `master` in several places: deploy guards, CI branch check, pipeline trigger, PR helper and workflow docs. These must change for `DEV`.
- Review the draft tooling carefully rather than assuming it is safe: `tools/deploy.mjs` passes a service-principal secret as a command argument, contains success-shaped fallbacks and broad result acceptance, and the proposed pipeline has not been validated on Azure DevOps/Linux. The previous response’s claim that later switching credentials alone requires no changes is not established.
- The user asked what merge versus squash means; no clear answer was given. Do not silently assume a permanent merge policy.
- The proposed weekly PRO → DEV data copy is **not implemented**. External writes, data governance and handling of platform/owner data need verification before building it.
- A session draft exists at `C:\Users\t7n2\.copilot\session-state\fc8b3620-f64b-4c8c-befa-d9f768ce0efc\files\workflow-plan.md`; repo docs are more current but also contain unverified claims.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\tools\deploy.mjs` — SQA/PRO deploy wrapper, authentication selection, Git guards, smoke tests and PRO tag creation; hard-codes `master` checks.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\tools\pr.mjs` — PR helper, currently targets `master`.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\tools\version.mjs` and `version.test.mjs` — Conventional Commit version calculation and tests; no release tag existed at last check.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\tools\stages.mjs` — Fabric workspace names and IDs.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\.azure-pipelines\deploy.yml` — draft trigger and SQA/PRO pipeline; currently triggers on `master`.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\.azure-pipelines\pr-validation.yml` and `templates\` — draft validation and deployment steps.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\workflow.md` — current workflow; contains `master` assumptions and needs correction.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\todos.md` — user’s single required location for open items; update status and branch references accurately.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\design-guide.md` and `packages\frontend\src\global.css` — Sales Stages-inspired design and draft light/dark tokens. The user-visible dark-mode toggle remains unimplemented.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\AGENTS.md` — project instructions; links to workflow and design guide.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\package.json` — dev/deploy/PR/test script entry points.
</important_files>

<next_steps>
1. Inspect current Git status and branch, repository instructions, and all `master` references in pipeline scripts, tests and docs. Preserve any user changes.
2. Implement the user’s latest request: use **`DEV`** consistently as the SSOT for deployment guards, CI trigger/source-branch validation, PR targets where applicable, workflow and todos. Direct commits to `DEV` must be supported; do not require PRs as the default. Do not change Azure DevOps policy or register pipelines without explicit authorization.
3. Review directly coupled deployment safety and correctness while changing the branch logic, especially secrets in arguments, error propagation, target checks, status validation, release tagging and fresh-agent behavior. Avoid claiming service-principal automation is working until verified.
4. Add focused tests for the changed branch behavior and run the smallest relevant test/build checks. Report honestly what remains unregistered or untested.
5. Later: select a CI identity, set up and test Azure DevOps pipelines, implement user-visible theme toggle, and address remaining items in `_docs\todos.md`.
</next_steps>