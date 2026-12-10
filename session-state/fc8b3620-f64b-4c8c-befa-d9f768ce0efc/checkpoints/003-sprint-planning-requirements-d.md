<overview>
The user is setting up a Sprint Planning Fabric app in `C:\Users\t7n2\Documents\DASH_Sprint_Planning`. Pipeline development is on hold while we gather and document app requirements; do not start app implementation or production deployment yet.
</overview>

<history>
1. Set up an isolated feature-workspace workflow: feature branches start from `SQA`, PRs target `SQA`, and an approved SQA commit is intended to deploy to PRO. Automatic release remains disabled and unverified.
2. Created and pushed `SQA`, `PRO`, and `feature/mvp`. The user subsequently made `SQA` the default and reported deleting `DEV` and `master`. `PRO` is a bootstrap branch, not proof of the current production deployment.
3. Created [Azure DevOps settings reference](C:/Users/t7n2/Documents/DASH_Sprint_Planning/_docs/azure-devops-settings.md) and committed/pushed it on `feature/mvp` as `7424987`.
4. The user opened a test PR and reported that checks blocked merging until they completed and the author’s own approval was insufficient. Independent approval, approval reset, feature-push triggering and the remaining policy checks still require verification.
5. Discussed CI identity: the user chose an approved service principal for the initial deployment setup, then wants to evaluate alternatives such as workspace identity after the initial flow is proven. Identity setup is being discussed with a colleague.
6. The user asked to pause pipeline work and define app scope and requirements before implementation. We created a draft requirements document and updated the open-item list and workflow to reflect the pause.
7. The user asked to be questioned directly via the structured chat form. We have been asking focused requirement questions and recording answers. The latest answer has **not yet been written to the draft**.
</history>

<work_done>
Uncommitted documentation changes on `feature/mvp`:
- `_docs\app-requirements.md`: new draft capturing the MVP, calculations, access, analysis-ticket handling and open decisions.
- `_docs\todos.md`: pipeline work marked on hold; partial PR-test observations and the planned service-principal approach recorded.
- `_docs\workflow.md`: pause, partial test observations and initial CI identity approach recorded.

The local starter app was previously launched against its isolated MVP Fabric workspace; its page rendered and its management endpoint returned HTTP 200. Static checks previously passed: typecheck, build, lint, 71 frontend tests and 11 tooling tests. These do not prove release automation or a deployed production app.

The current requirements discussion was interrupted immediately after the user answered the event-day questions. Record those answers before asking the next question.
</work_done>

<technical_details>
## MVP requirements agreed

- Initial team: DASH; DELTA may be considered later. A DASH Entra group exists, but its identity and authorization integration are unverified.
- Team data must be inaccessible outside the authorized group, including direct API access. All team members may edit all team data in the MVP. Cross-team administrator access remains undecided.
- Replace the fragile Excel sprint planner. The app owns data when not owned or obtainable elsewhere.
- DASH sprints currently run two weeks, **Wednesday through Tuesday**. First day is sprint planning; last day is review and retrospective. Normal working days are Monday–Friday; weekend work is possible.
- Sprint names are `DASH_nn`, increasing continuously without an annual reset. Sprints for the same team cannot overlap.
- A completed sprint may be reopened and edited. Changes take effect only after approval by an authorized PO; multiple people can be POs. PO designation and downstream recalculation remain open.
- Planned and actual capacity are per person per day in increments of 0.25 person-days. One person-day is the expected standard, **not a maximum**. Show totals per person and team; retain planned versus actual for comparison.
- A completed sprint requires an explicitly entered achieved story-point total, including zero, and must have nonzero total actual person-days. Missing workday actual entries are treated as zero after a warning and team confirmation.
- Special event days such as ADAC team days and planning/review/retro need distinct visual marking. Existing individual planned entries must not be overwritten. **Latest answer:** visually mark empty fields and show the centrally managed event-type value as a suggestion, not an automatic entry. Event types centrally define the suggestion (e.g. all ADAC events have the same value). Team may confirm treating missing workday actual entries as zero. Persist this answer in `app-requirements.md`.
- Completed normal stories count toward achieved story points; unfinished stories do not. Manual entry of totals from Jira is acceptable for MVP.
- Per-sprint factor = achieved story points / actual person-days. Historical factor uses the last five **completed** sprints, weighted as total eligible achieved points / total actual person-days.
- With fewer than five completed sprints, a manually entered fallback factor is mandatory for missing history. Combine observed and fallback factors by counts out of five. Example: 3 observed sprints with factor 2 and 2 missing with manual factor 1 gives `(3/5 × 2) + (2/5 × 1) = 1.6`.
- Suggested future sprint points = planned person-days × resulting factor, mathematically rounded to a whole number.
- Analysis tickets are tracked separately and the team leaves capacity for them. Estimated overall actual points = actual person-days × the factor from **before the sprint**. Subtract completed ordinary-story points and distribute the remainder among completed analysis tickets when values are not entered manually.
- Manual analysis values are subtracted before distributing the rest. If manual values exceed the remainder, warn and let the team choose to edit them or explicitly reset them and split evenly; never silently discard values. If ordinary points alone exceed the estimated overall total, warn and let the team resolve it, not negative analysis points.
- Automatically estimated analysis points are excluded from future factors; manually entered analysis points are included. Show estimated and manual results separately. The denominator still includes all actual person-days, so factors may understate output where analysis effort is excluded.
- No per-ticket person-day tracking in MVP. For uneven point splits, the team decides on the spot; exact interaction and total validation are still open.
- Jira integration is optional later; evaluate the DASH dashboard and integration complexity. Manual entry is acceptable for MVP. Scrum poker is a separate later feature. No Excel sample is currently available.

## Release / identity caveats

- `deploy.yml` is a draft with `trigger: none`; a manual run could still be possible. It is not production-ready.
- A Fabric workspace identity is a Fabric-managed service principal for supported connections from Fabric items. A supported direct Azure DevOps pipeline login using it was not established.
- Microsoft documents ADO-to-Fabric CI/CD using a service principal, and a workload-identity-federated service connection as a possible secretless approach. Rayfin accepts `RAYFIN_TOKEN`, but obtaining/refeshing a token per release job and using federation with this specific Rayfin workflow has not been tested.
- Configure and test Fabric permissions, secure authentication, PRO branch/tag permissions, independent approval, exclusive lock, release ordering, rollback/reconciliation and SQA/PRO deployment before enabling automation.
- PRO deploy, tag push and PRO branch push are not atomic.
- References: Microsoft [Fabric CI/CD tutorial](https://learn.microsoft.com/en-us/fabric/cicd/tutorial-fabric-cicd-azure-devops), [workspace identity authentication](https://learn.microsoft.com/en-us/fabric/security/workspace-identity-authenticate), and [Fabric ADO extension federation example](https://github.com/microsoft/ms-fabric-azure-devops-extensions/blob/main/Docs/getting_started.md).

## Development environment

- App repo: `C:\Users\t7n2\Documents\DASH_Sprint_Planning`.
- MVP workspace: `WS_DataAnalytics_Feature_Sprint_Planning_mvp-63eca96578`, ID `57988e29-1246-408c-b173-8c2383643747`, capacity ID `4836b0f7-b978-471a-be55-20b28dcae631`.
- SQA workspace ID `7a8a24e6-f1ca-48df-b756-b872cdb20fea`; PRO workspace ID `d4ba2590-c374-4ea1-86ca-bad1d7aa2cbd`.
- `npm run dev` uses a locally ignored branch-to-workspace binding. Do not assume the development server is still running.
</technical_details>

<important_files>
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\app-requirements.md` — current uncommitted requirements draft; immediately update special-event and warning rules from the latest user answer.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\todos.md` — single project list of open items; pipeline pause and outstanding work are documented.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\workflow.md` — delivery workflow, caveats and pipeline pause.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\_docs\azure-devops-settings.md` — detailed intended ADO settings and verification record; live settings should not be claimed as verified without evidence.
- `C:\Users\t7n2\Documents\DASH_Sprint_Planning\AGENTS.md` — project instructions, including all project documentation in `_docs` and open items in `todos.md`.
</important_files>

<next_steps>
1. Update `app-requirements.md` with the latest answers: event types centrally manage the suggested capacity; empty fields are visually marked and show the suggestion without automatically filling; team confirms that missing actual workday entries count as zero before sprint closure. Remove or revise the now-resolved open questions.
2. Continue the requirements interview using the structured question tool, as explicitly requested by the user. Ask focused questions rather than asking in plain chat. Remaining topics include:
   - How POs are designated and whether approved changes to historical sprints update existing future forecasts or only future calculations.
   - Exact UI and validation for uneven analysis allocations, zero analysis tickets, and whether warnings block closing until resolved.
   - What happens with no completed sprint history: likely the mandatory manual factor, but verify explicitly.
   - Entra group identification and administrator access; do not claim server-side group authorization is implemented or supported without later validation.
   - Which Jira dashboard values are manually entered and the authoritative source of sprint dates and results.
3. Keep pipeline implementation paused. Do not commit the current documentation changes unless requested. Do not implement the app until the user’s requirement-gathering phase is sufficiently complete and they direct implementation.
</next_steps>