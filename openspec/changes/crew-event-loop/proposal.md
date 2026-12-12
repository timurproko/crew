# Proposal

## Why

Pushed checkpoints wait for coordinator attention, multi-task wait hides the first result, and over-full workers can idle without handover. Make the coordinator react to task events instead of waiting for the person to ask for status.

## What Changes

- Review the exact published PR head from an isolated read-only task while the author keeps working; add opt-in `crew spawn --auto-review` and coalesce newer heads behind one active reviewer.
- In automatic mode, combine the completed head's BLOCKING/FOLLOW-UP findings, report path and failed required CI jobs/links into one rework message; announce approval plus green required checks, and escalate the second failed round.
- Detect context usage above a configurable percentage (default 100), safely replace the session with a fresh agent and a durable takeover brief, and expose one-line progress in status/wait.
- Make multi-task wait return on any report, failure, person-needed, review or CI result; preserve the previous all-task barrier with `--all` and document the current behavior before replacing it.
- Distinguish provider policy/content refusals from transient errors; hand over to a permitted candidate of a different provider without repeated nudges, honoring task/project provider preferences and preserving the refusal context for independent evaluation.
- Update README, CLI help and the generated coordinator AGENTS.md rules in `COORDINATOR_RULES`, not the repository's shared root AGENTS.md.

## Capabilities

### New Capabilities

None; these extend existing orchestration and worker recovery.

### Modified Capabilities

- `task-orchestration`: checkpoint review, automatic combined fix rounds, head-bound results and any-event wait.
- `worker-dispatch`: context-limit detection, safe same-task fresh-session takeover and distinct-provider refusal recovery.

## Impact

Primary files are `crew.mjs`, `crew.test.mjs` and `README.md`; detailed behavior belongs in `docs/event-loop.md`. Existing home/task fields remain valid; absent auto-review means manual mode. No new daemon, merge authority, dependencies or Herdr changes. Five implementation outcomes remain five separate commits; design describes a PR split if the diff grows too large.
