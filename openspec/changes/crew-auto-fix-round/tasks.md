# Tasks

Implementation prerequisite: PR 40 must be merged and this draft plan approved. This branch is planning-only; preserve A's code, spec and cleanup fixes when starting implementation.

## 1. Automatic ships evaluate actual required CI for the exact current head

- [x] 1.1 Capture automatic-fix consent on new --auto-review admissions while preserving legacy/manual behavior; add focused required-ci fixtures proving older auto-review tasks do not send fixes.
- [x] 1.2 Implement bounded project-account-aware effective required-check evaluation with producer/head/attempt validation and green/failed/pending/none/unavailable states; required-ci tests cover optional failures, rules/classic requirements, denied/incomplete evidence, duplicate names, reruns and zero requirements.
- [x] 1.3 Document required-CI versus observational rows and saved consent in README, docs/event-loop.md, help and generated coordinator rules; focused tests assert help, valid full JSON, unchanged fleet v1 and existing-home rule refresh. Commit this outcome separately.

## 2. Settled review and required CI produce one combined fix request

- [x] 2.1 Add a head-bound aggregate obligation independent of display reviewRound and join both result orders; auto-combined-fix tests cover review-only/CI-only failures, repeated reports/jobs, replacement sessions, head churn and Plan exclusion.
- [x] 2.2 Create lossless durable packets containing report path, classified findings and failed required job names/links, delivered through one short lifecycle-guarded message; tests cover long Unicode/quotes, fast done, concurrent/restarted waits, ambiguous sends and unavailable/blocked authors without duplicate writers.
- [x] 2.3 Enforce one automatic fix then person escalation on a second failed round, preserving delta review and manual escape hatches; tests prove no third automated round, no fabricated CI review verdict and no FOLLOW-UP-only fix request.
- [x] 2.4 Document packet delivery, uncertain-send recovery and round boundaries in README/help/coordinator rules; focused template and message-contract tests pass. Commit this outcome separately.

## 3. Approval plus green required checks wakes wait without merging

- [ ] 3.1 Publish deduplicated head-qualified approval/green, no-required-checks and attention events with freshness invalidation; auto-fix-events tests cover new pushes, reruns, unknown evidence, manual commands and FOLLOW-UP backlog handoff.
- [ ] 3.2 Preserve owner/inspector authority, event receipts, settled-ship cleanup and deferred child-review cleanup; targeted automatic-ship-finish, wait-deferred-review-cleanup, reported-wait-no-ci and new event tests pass.
- [ ] 3.3 Update README, docs/event-loop.md, help and generated coordinator rules with person-only merge authority and advisory-label limits; focused output/template tests pass and Windows/Linux CI runs the full suite. Commit this outcome separately.
