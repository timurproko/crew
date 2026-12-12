# Proposal

## Why

Part A wakes the coordinator for head-bound review and CI observations but still requires it to assemble rework by hand. Automate one combined fix round without mistaking observed check successes for actual required-check satisfaction.

## What Changes

- Evaluate the exact PR head's effective required CI, preserving unknown/pending/failed/green and positively absent requirements as distinct states.
- Join settled review findings and required CI into one durable rework packet delivered to the worker without coordinator composition; send one fix request, then escalate a second failed round.
- Announce covered approval plus green required checks on wait, keep FOLLOW-UP work non-blocking and preserve manual commands and person-only merging.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `task-orchestration`: automatic required-check evaluation, combined rework delivery and bounded fix rounds for opted-in ships.

## Impact

Planning-only follow-up B to https://github.com/timurproko/crew/pull/40 (review-approved at ec756aef; not merged when planned). Implementation is blocked until A lands and this plan is approved. PR 39 prompt spooling is merged on the default branch. This branch starts at main 0502516; it intentionally contains neither A's code nor another OpenSpec change. Expected implementation files: crew.mjs, crew.test.mjs, README.md, docs/event-loop.md and the generated COORDINATOR_RULES template inside crew.mjs. Root AGENTS.md is unchanged. No daemon, new labels, policy/settings writes, automatic merging or context/provider recovery.
