# Design

## Context

Baseline `8cab4de` has an all-task wait barrier: `cmdWait` prints reports only once all IDs settle or timeout. An extracted-function two-task probe and the focused reported-wait-no-ci test confirm it. Review refuses working tasks and can fast-forward the author copy. Existing fixed-head reviewers, saved verdicts, delta coverage and process-owned locks provide the implementation foundation.

## Goals / Non-Goals

Part A implements isolated pushed-head review, opt-in automatic review and any-event wait. Parts B/C own automatic combined rework, context renewal and provider-refusal recovery. No daemon, automatic merging, new labels or recovery behavior is added here. Root AGENTS.md stays the shared delivery template; COORDINATOR_RULES is the home's generated template.

## Decisions

### Isolated review and serialized scheduling

Working review requires an identity-matched open PR and immutable SHA. Reported manual tasks retain local-head fallback when PR evidence is unavailable. Fetch objects without moving author refs, index or FETCH_HEAD; allocate the existing isolated scout copy and give its reviewer the fixed SHA. No author stop, reset, merge or stash is permitted. Preserve exact-head verdicts and delta/full review selection.

A process-owned per-ship review lock serializes explicit and automatic starts through allocation/publication. Existing preparing/working review records prevent duplicates, including after interrupted starts. Only one active reviewer is permitted; while it works, newer observations replace the pending desired head. Once it reports or ends, only the newest head starts. Completed same-head observations are deduplicated; a repeated explicit manual request can deliberately review again. Stale findings remain historical, not approval of a new head.

### Owner-wait-driven controller

Add --auto-review at ship spawn; absent means manual mode. Each owner wait observes reported implementation and pushed PR heads, including before a report. Plan-only reported tasks are not reviewed automatically. Child reviewers are observed by ship ID. GitHub calls are bounded; unchanged unavailable observations are deduplicated. No process running means no push detection: coordinator rules immediately re-enter wait while work remains. Status does not run the controller, send input or query CI.

Store optional review observations and event receipts via existing task transactions, preserving unknown metadata. Use fresh parent/worker/head checks before actions. Sleeps and GitHub observations do not hold placement. Concurrent waits must not start duplicate reviewers. A failed/malformed reviewer produces an event rather than automatic restart loops.

### Any-event wait

Default wait returns the first available event batch, identifies task/type/head and does not describe unrelated pending tasks as timed out. --all retains the previous report/terminal barrier and timeout output. Exit 124 means a real timeout; person-needed stays exit 7. Manual reported tasks still return immediately without CI reads.

Persist owner delivery cursors independently of inspectors. Already-consumed automatic reports cannot starve later results. Observe child review reports/failures even for manual ships. CI observation is enabled only for automatic ships: publish exact-head check-run and legacy-status result changes, with head verification before and after bounded reads. These are observational results, not required-check readiness certification; empty, unknown or failed reads never mean green required CI. Automatic combined fix messages and actual required-check evaluation belong to B.

Avoid an unbounded event log: keep latest per-source facts and consumed fingerprints so changed results wake wait and unchanged polls do not. Publish all available source changes in a batch before advancing their cursors; non-owner observations do not consume owner events. On entry, existing terminal/manual reports remain readable; automatic reported tasks use receipts to keep waiting for new results. Preserve child-report consumption after reviewer automatic cleanup.

## Risks / Trade-offs

- Polling misses intermediate pushed heads and stops between commands: newest observed head wins, and docs require an active/re-entered wait.
- PR moves during observation: revalidate exact head, never claim stale approval or CI readiness.
- Lost launch acknowledgment: existing persisted preparation/launch authority prevents a second reviewer; ambiguous work requires ordinary guarded cleanup.
- Old tests expect author fast-forward or overlapping reviewers: replace those assertions with exact-head isolation and deduplication, preserving relevant label and verdict checks.
- PR 39 merged on 2026-12-12 while A was implemented: its safe spooling is available on the default branch for B/C. A uses short launches and does not merge or copy that independent repair.

## Migration Plan

Optional auto-review and observation fields default off/empty without a registry version bump. Refresh generated rules at crew start. Scripts needing the old barrier use --all. Commit 1 lands review scheduling/tests/docs; commit 2 lands wait events/tests/docs. Run only targeted gaps locally; Windows/Linux CI owns the complete suite. After A is pushed, write linked B/C plans without implementing them in PR 40.
