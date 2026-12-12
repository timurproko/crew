# Proposal

## Why

Pushed checkpoints wait for coordinator attention and multi-task wait hides the first result. Part A makes the coordinator react to published work and results without waiting for the person to request status.

## What Changes

- Review exact pushed heads in isolated read-only tasks while the author keeps working; opt in per ship with --auto-review and coalesce newer heads behind one active reviewer.
- Return from wait on any selected task event, including child review and observed CI results; retain the old all-task barrier as --all.
- Update README, CLI help and the generated coordinator AGENTS.md rules, not root AGENTS.md.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `task-orchestration`: checkpoint review, automatic review scheduling and any-event wait.

## Impact

PR 40 is part A, approved on 2026-12-12, with two implementation commits. Part B (combined automatic fix rounds) and part C (context renewal and provider-refusal recovery) are separate follow-up plans/PRs. PR 39 remains the prompt-spooling dependency for long takeover launches; part A uses existing short read-the-brief launches and does not copy or merge that repair. Optional fields preserve old homes and manual tasks. No daemon, automatic rework, merge authority, dependencies or Herdr changes.
