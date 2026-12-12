# Design

## Context

See proposal.md for motivation. Baseline is `8cab4de` (PR 38).

- `cmdWait` loops until `settled.size === ids.length`, sleeps while any task is unsettled, then prints reports. One reported task plus one working task reaches timeout and exits 124; the first result is not delivered early. `--all` does not exist. Source inspection and a disposable extracted-function probe confirm this; `reported-wait-no-ci` passes for today's single-task manual behavior.
- `cmdReview` refuses every state except reported. `pullRequestReviewHead` can fetch and merge --ff-only in the ship copy, refusing local ahead/diverged work. `launchWorker` already creates a separate scout copy, and fixed-head/delta review and stale approval evidence already exist.
- `cmdDone` records stage/link and review verdicts; `sendTaskTell` has lifecycle serialization; wait handles quota/login, errors and idle workers. Error recovery currently allows three nudges before candidate fallback. It does not distinguish policy refusal or context exhaustion.
- Status reads terminal state but has no context-percentage parser. Fleet v1 must stay minimal. `COORDINATOR_RULES` is the generated AGENTS.md template; root AGENTS.md is the shared delivery template and must not change.
- PR 39, `fix(launch): spool long prompts to scripts`, is still open and absent from this baseline. Its per-launch script path must be available before long takeover launches; do not assume it has merged or use a real Claude installation in tests.

## Goals / Non-Goals

**Goals:** head-bound, restart-safe actions; safe concurrent author/reviewer sessions; bounded owner-driven observation; backward-compatible task loading; prompt losslessness; one-line coordinator events.

**Non-goals:** a daemon/webhook service, automatic merging, changes to shared delivery authority or Herdr, a new label state, bypassing provider policies, or full local suite execution.

## Decisions

### 1. Observe events in the owner's wait; keep report hooks lightweight

Keep Crew command-driven rather than introduce a background service. An owning `crew wait` polls task records frequently and Core/GitHub on bounded intervals, observes child reviewers even when only their ship ID was requested, and advances an idempotent per-task controller. `crew done` records a report event; it does not grant a worker coordinator authority. Bounded GitHub failures emit unavailable events, never green CI. Rotate task observations so one slow/unavailable task cannot starve the rest.

Persist additive controller facts (observed/desired head, active reviewer, head-bound review/CI results, failed-round count, action receipts and events) through existing task transactions. Acquire lifecycle/placement authority only for the corresponding short state transition or terminal operation, not CI polling or sleeps. Revalidate generation, PR identity and head immediately before an action. Restarts/concurrent waits must not duplicate reviewers or messages. An ambiguous message delivery is surfaced for a person rather than blindly resent; a durable receipt alone cannot prove Core delivered it.

This reacts to every **observed** pushed head; rapid intermediate pushes can coalesce. No command running means no observations or notifications. Generated coordinator rules keep wait active and immediately re-enter after each event/timeout, so the person need not request status. Status remains an inspection, not another controller.

### 2. Isolate review from the author's Git state

`crew review <id>` accepts working or reported ships. Resolve and verify the exact PR repository, branch and SHA; working review requires a readable open PR, not local HEAD. Fetch and check out that immutable SHA in the review copy without merging, checking out, stashing or resetting the ship copy. Dirty or ahead author work is irrelevant to a pushed checkpoint. Preserve reported manual local-head fallback when no PR is readable. Snapshot available report/brief references; absence of a report must not prevent working-head review.

Add task-level `crew spawn --auto-review`; default is false and no project-wide switch is needed for this outcome. Observe implementation reports and new pushed heads independently of CI; skip plan-only report heads. Reserve one active reviewer per ship under serialization. Further pushes update one pending desired head; finish the active review, retain its historical evidence, then start only the newest head. Do not send stale findings as rework or publish stale approval for the new head. Preserve delta-review bases and advisory-label lifecycle; concurrent explicit review returns the existing reviewer or a clear already-running result.

### 3. Combine one fix round per completed head

Automatic mode observes actual required checks for the exact PR/head, including effective requirements and latest attempts; optional failures do not trigger this loop. Pending, absent, malformed, denied or unknown required-check evidence is not green. Recheck head before declaring readiness or sending work. Keep CI status separate from APPROVE: neither labels nor an empty check list prove success.

Wait for both the review verdict and required checks to settle, whichever finishes first. Build one message with head, report path, complete classified BLOCKING/FOLLOW-UP lists and failed required job names/links, explicitly saying none for empty lists. FOLLOW-UP-only approval does not trigger rework. First failed combined round sends one automatic --rework-equivalent message; a failed fix is the second round and emits needs-a-person, with no second automatic fix or third automated review round. Provider/session handovers, repeated reports and individual failing jobs do not increment this counter. Queue follow-ups separately through existing coordinator/backlog rules, not as mandatory scope in the fix request.

Approval plus verified green required checks yields a distinct wait event. A later push or pending rerun invalidates that readiness. Manual review, tell and land remain available; absent --auto-review retains no-CI-read reported wait. Closed/merged or superseded heads cannot trigger rework.

### 4. Safely renew over-full context

Expose `crew config context-limit <positive-percent>` with default 100. Recognize usage only from supported harness status-line formats, not arbitrary terminal prose or quota percentages; unknown stays unknown. Full status can display usage/limit and saved handover facts without sending input or polling GitHub; fleet stays unchanged.

The owning recovery-enabled wait checks usage even while the worker is working. Serialize against tell/done/relaunch, verify worker identity and source cleanliness, stop and confirm only that session, then recheck Git before launch. Busy dirty work defers; idle dirty work can transfer with an explicit file inventory. If a previously busy worker writes unexpected dirt during stop, retain it and ask for a person rather than launch an unauthorized dirty takeover. Missing Git/Core evidence, operations/locks or unsafe ownership defer, never discard.

Write a durable takeover brief in the task folder containing original brief, latest report, exact PR/head facts, local branch/HEAD, recent commits, git status and explicit dirty-work inventory. Preserve unpublished commits. Use a short read-the-brief launch instruction and the safe spooled-script transport from PR 39. Context renewal may reuse the current available profile in a fresh session, even for singleton saved policies; it must not exhaust or widen the ordinary quota fallback chain. Keep task ID, placement, terminal ownership history and review/CI obligations, and emit one pending/completed/blocked line.

### 5. Treat policy refusal separately from transient errors

Recognize explicit refusal diagnostics on a **currently stopped** agent screen before network recovery or generic blocked handling, including the reported Codex content-filter message. A real permission/question still requires a person; old transcript text while working is not a refusal. Prefer immediate distinct-provider handover (zero continuation nudges); if one nudge was already sent before classification, never send another. Ordinary network retry timing is unchanged.

Allow `crew project set <name> --refusal-provider-order <comma-separated-providers>` and a task override `crew spawn --refusal-provider-order ...`. This only ranks candidates already authorized by the saved task dispatch policy. Persist the admitted preference; task beats project, otherwise saved candidate order applies. Track refusal attempts per provider/task obligation so retries or account/model changes cannot loop back to the refusing provider. Unknown provider identity is not proof of a different provider. Use normalized `policyProvider` profile metadata where necessary, distinct from the existing quota `provider` override; infer only unambiguous known prefixes (for example openai-codex is OpenAI), never equate a different harness with a different provider.

Reuse the same-copy replacement lifecycle and takeover brief, including prior refusal reason and unchanged original task, so the next provider independently evaluates the request. Do not conceal/refashion the task to evade policy or weaken permissions/safety settings. Preserve pending review head and do not count a refusal as CHANGES NEEDED. Revalidate dirty-copy safety: clean/committed or proven idle only; other cases defer with one reason line. If no permitted different provider is usable, return needs-a-person with reasons; `--no-fallback`, CREW_NO_FALLBACK and ownership guards still apply.

### 6. Deliver each wait event rather than an all-task barrier

Default wait returns the first available event batch, names task/type/head, and does not print unrelated working tasks as timed out. Use separate owner consumption cursors so re-entering wait after a reported automatic ship can wait for its review/CI instead of instantly repeating that report. A newly selected existing manual report remains immediately readable for compatibility. Keep inspector cursors separate from the owner's cursor. Persist events before cursor advancement and never consume an event just because another task returned; retain unconsumed events over restart.

Add `--all` for the previous report/terminal barrier and timeout behavior; automatic work still progresses during that wait but intermediate events do not satisfy the all-task barrier. Return 124 only on actual timeout, 7 for a person-needed event, and success for reports/results/handover. Preserve existing explicit stop/failure output semantics. Review and CI result events on a ship need no separate reviewer ID.

## Risks / Trade-offs

- Polling misses intermediate pushed heads and stops between commands → newest observed head wins; state the no-daemon boundary and keep coordinator wait active.
- PR moves or checks rerun mid-read → exact-head/attempt validation and final head check; never infer required checks from optional successes or Approved labels.
- Core send/launch can succeed without acknowledgement → durable action/launch intent, reconcile proven receipts; unknown send needs a person, not a duplicate fix message.
- Context/refusal text could be task prose → harness-aware current status/error evidence and negative fixtures; no transcript-wide percentage/refusal matching.
- Stopping a session races file writes → same-task serialization, confirmed stop and post-stop Git recheck; retain unexpected dirty work.
- Provider identity through a gateway can be ambiguous → explicit policyProvider metadata or conservative no-alternative result, not a guessed different provider.
- PR 39 remains unmerged → prefer its published implementation once merged; if still absent, carry only the needed compatible spooling helper with context handover and hermetic fake-agent tests, not unrelated repair history.

## Migration Plan

Optional fields default to manual review, context limit 100 and no refusal preference; preserve unknown registry/task metadata. No bulk rewrite or registry version bump. Refresh generated coordinator rules at normal start. Document --all as the escape hatch for scripts needing the old barrier. Rollback preserves new metadata but loses automation, so tell the coordinator to use manual review/tell on the older binary.

Implementation remains **five separate commits**, in the PR outcome order: pushed-head review; automatic combined fix; context renewal; any-event wait; refusal handover. Each includes its tests and relevant README/help/template updates. This is a sizeable change: if review size warrants separate PRs, split A = review + any-event wait (two commits), B = automatic fix (depends on A), C = context + refusal handovers (two commits). Each split PR needs its own single linked OpenSpec plan before implementation; this draft currently covers all five.

Run only focused gap tests locally using fake Core, GitHub and agent executables on both OS paths; include concurrency/head churn, stale results, CI ordering, duplicate sends, dirty/idle takeover, singleton context renewal, refusal-provider identity/preferences, and long quoted Unicode prompts. The full Crew suite must remain green in Windows/Linux CI; do not run it locally or depend on a locally installed Claude.
