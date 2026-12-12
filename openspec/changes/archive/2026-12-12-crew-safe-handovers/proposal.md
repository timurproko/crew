# Proposal

## Why

Over-full sessions can stop making progress, and provider policy refusals currently enter the transient-error nudge schedule. Renew context safely and distinguish refusal recovery without losing work, widening the allowed worker policy or disguising a refused task.

## What Changes

- Add a configurable context-use limit, default 100 percent, recognized from current agent status lines; renew clean/committed work, or explicitly preserve dirty work only when the old worker is proven idle.
- Build a durable takeover brief from the task, report, PR/review and Git state, and reuse PR 39's lossless prompt spooling.
- Classify current stopped policy/content refusals separately from network errors, allow at most one nudge, and escalate a repeated refusal to a person without automatic relaunch or provider switching.
- Preserve the exact refusal text, task and copy; expose task/provider/refusal status and wait lines while preserving fleet v1. Provider preference ordering is out of scope.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `worker-dispatch`: context detection, same-copy continuity, bounded refusal notification and human escalation.
- `task-orchestration`: passive handover status and first-event notification without weakening ownership or cleanup.

## Impact

Follow-up C to merged https://github.com/timurproko/crew/pull/40. The coordinator approved the original context outcome and revised outcome 2 to human-only refusal escalation; automatic provider rerouting and provider preference ordering are explicitly removed. PR 39, https://github.com/timurproko/crew/pull/39, is merged and supplies prompt spooling. B is separately planned at https://github.com/timurproko/crew/pull/41; C does not require B but must preserve its optional task metadata if present. This branch starts at main 0502516 and contains only this OpenSpec change. Expected implementation: crew.mjs, crew.test.mjs, README.md, docs/event-loop.md and generated COORDINATOR_RULES, not root AGENTS.md. No daemon, automatic merging, policy circumvention, new providers outside saved dispatch, or changes to transient-network retry timing.
