# Tasks

## 1. Pushed-head reviews run beside the author

- [ ] 1.1 Resolve working PR identity and isolate exact-head review without moving author refs/index/FETCH_HEAD; focused tests cover dirty/ahead/diverged work, missing reports and unavailable PRs.
- [ ] 1.2 Add --auto-review and serialized newest-head scheduling with restart/concurrency deduplication; focused tests cover overlapping starts, queued checkpoints, stale verdicts and Plan reports.
- [ ] 1.3 Document review opt-in, no-daemon boundary and manual compatibility in README/help/generated coordinator rules; focused tests assert help and existing-home rule refresh. Land as the first implementation commit.

## 2. Wait wakes on each result while --all preserves the old barrier

- [ ] 2.1 Return first report/failure/person-needed and child review events by ship ID, with non-starving durable owner receipts; focused tests cover two-task wakeup, restart, inspector isolation and unchanged manual reports.
- [ ] 2.2 Observe exact-head CI result changes for automatic ships without claiming required-check readiness or sending rework; focused fake-GitHub tests cover result changes, unavailable evidence and moving heads.
- [ ] 2.3 Add --all, actual-timeout/person-needed exit semantics and immediate coordinator re-entry guidance in README/docs/help/generated rules; focused tests cover the old barrier, timeout and template refresh. Land as the second implementation commit.
