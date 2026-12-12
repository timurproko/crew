# Tasks

Implementation prerequisite: PR 40 must be merged and this draft plan approved. PR 39 spooling is already on main. C does not depend on B/PR 41; preserve B's unknown optional fields if it lands first.

## 1. Context-limited workers transfer safely to fresh sessions

- [x] 1.1 Add owner-set context-limit configuration with default 100 and strict finite-positive validation plus harness-aware current status-line parsing; context-renewal tests cover boundary equality, legacy defaults, unsupported/stale evidence, quota percentages and quoted prose.
- [x] 1.2 Implement generation/lifecycle-safe same-copy takeover with pre/post-stop Git checks and clean/committed or proven-idle dirty eligibility; context-takeover-race tests cover unpublished commits, dirty busy deferral, idle dirty continuity, new writes during stop, operations/locks and unknown/unconfirmed Core evidence without concurrent writers.
- [x] 1.3 Generate durable takeover briefs with original task/report/PR/review/Git/dirty state and preserve task identity, placement, terminal history, fixed review head and optional fix obligations; fake-agent tests prove long Unicode/quoted prompts use PR 39 transport without a local Claude installation.
- [x] 1.4 Permit same-profile singleton context renewal without consuming quota fallback, and bound immediate repeated overflow; focused tests prove saved coordinator policy retention, no fabricated quota failure and needs-a-person rather than renewal churn.
- [x] 1.5 Add one-line wait/status events and additive full JSON while preserving read-only inspection, --all and fleet v1; update README/docs/help/generated coordinator rules, and pass focused authority/template tests plus A's automatic-ship-finish and wait-deferred-review-cleanup gaps. Commit this outcome separately.

## 2. Provider refusals escalate to a person without automatic provider switching

Revised and approved by the coordinator: remove provider preference ordering and all automatic refusal handovers.

- [x] 2.1 Classify explicit current stopped policy/content diagnostics before generic recovery; provider-refusal fixtures cover the reported Codex error, supported refusal formats, old/quoted transcript text, genuine permission/questions and unchanged ordinary network/quota recovery.
- [x] 2.2 Bound refusal notices to at most one for the same worker/assignment, count an existing continuation, persist repeated-refusal needs-a-person across waits and suppress all automatic replacement; focused tests cover concurrency, non-owner/no-fallback authority and explicit manual relaunch.
- [x] 2.3 Preserve verbatim refusal context, provider/task identity, working copy, saved policy, fixed reviewer head, approval and optional fix obligations; wait/plain status name task, provider and complete diagnostic in one line, full JSON adds passive facts and fleet remains unchanged.
- [x] 2.4 Document human-only refusal escalation and the coordinator's prohibition on autonomous cross-provider relaunch in README/docs/help/generated rules; pass targeted refusal and A's wait/relaunch/cleanup regressions, then commit this outcome separately. Windows/Linux CI runs the full suite.
