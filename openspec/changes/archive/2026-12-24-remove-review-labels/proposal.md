# Proposal

## Why

Crew wrote Build, Review and Approved labels onto implementation pull requests in every project that did not opt out. Those labels are not wanted, and standing direction d:d-cz1ctr forbids review-label automation in every repository.

## What Changes

- Remove the review-label hook: no label is read from `labels/base.json`, written or removed on a pull request.
- Remove `CREW_REVIEW_LABELS_REPO`, the label warning and its deduplication marker, and the saved label snapshot on reviewer tasks.
- Keep verdict recording, the reviewed head, approval coverage, stale handling and the native APPROVE review as they are. `DELIVERY_LABELS_ENABLED=false` still skips the native approval.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `task-orchestration`: review labels are removed; verdict recording is restated without labels; terminal metadata scenario names native approval.

## Impact

`crew.mjs` (review-state hook, relaunch and land call sites, coordinator guidance), `crew.test.mjs` (label-only tests and fixture removed), `README.md` and `docs/event-loop.md`. No workflow, label or repository setting changes are made here. Labels already on existing pull requests are not removed by crew.
