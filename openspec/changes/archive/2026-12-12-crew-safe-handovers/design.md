# Design

## Context and implementation prerequisite

Part C follows https://github.com/timurproko/crew/pull/40, approved at ec756aef but still open when planned. Wait for A to merge and this plan's approval before implementation; do not merge it yourself or recreate/copy A on the older baseline. This branch starts at main 0502516. PR 39 is merged and its startTerminal launch-<nonce>.sh transport already handles long/multiline instructions. Part B is https://github.com/timurproko/crew/pull/41; neither follow-up requires the other, but both must preserve unknown task metadata.

Source inspection: replaceWorker currently excludes tried candidates, kills/removes the prior terminal and launches in the same copy; its short instruction mentions brief/report/Git but has no generated takeover packet or dirty-work gate. recoverWorker gives transient errors three nudges. There is no context-limit or refusal-specific parser. The profile provider field measures quota, not necessarily policy-provider identity. Worker placement, generation fencing and owned-terminal history already exist.

Concrete extension points: cmdConfig/registry transactions for the context limit; usableCandidates for saved context-renewal selection; cmdWait, stoppedOn, lastWords and recoverWorker for observations; launchTaskTerminal for context replacement; cmdStatus for passive full JSON. Outcome 2 was revised and approved by the coordinator: refusal escalation belongs to a person, with no new provider identity metadata or preference configuration. A adds implicit child-review recovery, any-event wait receipts and guarded cleanup independent of those receipts. Re-read A's README/docs/event-loop.md and specs when implementation starts; preserve its automatic-ship-finish and wait-deferred-review-cleanup fixes.

Implementation reconciliation: main PR 43 (`dd8dc8d5`, automatic combined fixes) is now merged. Preserve its consent, exact-head CI/review evidence, prepared/sending/delivered/uncertain action state, packet references and two-round budget while adding canonical follow-up history. Refusals pause this controller and are rechecked before automatic delivery; context renewal cannot duplicate its messages. The delta specs retain main's current requirements and extend them with context/refusal facts. Cross-feature proof is `auto-fix-handovers` alongside both feature sets' named gaps and the complete Windows suite.

## Goals / Non-Goals

Safe, same-copy fresh sessions with durable continuity and task-qualified events. No daemon, copy disposal, uncommitted-work loss, automatic merging, provider-policy bypass, permissions downgrade, implicit widening of saved dispatch or changes to ordinary network retry timing. This is not a transcript/memory reconstruction service.

## Decisions

### Context configuration and evidence

Add `crew config context-limit [positive-percent]`: show is read-only, set requires the owner and uses the existing registry transaction; absent is 100. Reject zero, negative, nonfinite or malformed input without writes. The owning recovery-enabled wait reads current terminal status lines even while a task is working. Renew only unfinished working tasks; reported/completed tasks use ordinary cleanup instead. --no-fallback and CREW_NO_FALLBACK=1 disable renewal as well as other recovery.

Implement harness-aware parsers over sanitized current status-line evidence, with supported formats represented by captured/synthetic fixtures. A percentage in arbitrary prose, a quota indicator or an old quoted line is not context evidence. Unknown/unsupported formats remain unknown and do not replace workers. Full status can display recognized usage and saved limit/handover facts using its existing terminal inspection, without controlling work or polling GitHub; fleet adds no terminal reads or fields.

### Shared safe takeover lifecycle

Keep context renewal distinct from existing quota/network recovery and refusal escalation; manual relaunch semantics do not change. Before automatic context replacement, validate worker generation, launch authority, current Core state, Git operations/locks and source status under existing lifecycle/placement ordering. Clean or fully committed work, including unpublished commits, may transfer. Dirty source can transfer only after positive idle/done observation before stopping. Busy dirty work defers, never force-kills. Ignored build output is preserved in the same copy; no cleanup/disposal is involved.

Stop only recorded task-owned sessions, confirm the prior worker is gone and re-read Git before launch. New committed work is included in the packet; unexpected dirt after stopping a previously busy worker requires a person. Unknown evidence, changed generation, Git operations or unconfirmed stop must not launch a concurrent writer. Use existing nonce intent/publication and terminal history, not age/PID guesses or generic cwd ownership. Do not hold registry locks across Core, Git or copy inspection; preserve existing lifecycle lock order.

Persist full coordinator messages before sending with pending/sent/unconfirmed delivery receipts. The durable takeover brief carries them in chronological order, including approvals and superseding requirements; legacy message counts without canonical text block renewal for a person. Refresh Core after the final potentially slow Git inspection so dirty work never uses stale idle evidence.

Write a durable task-folder takeover brief with original task/brief path, latest report, available rework/review packet references, exact recorded/verified PR and fixed review head, local branch/HEAD, recent commits, Git status and dirty-file inventory. Label missing/stale evidence explicitly. Prefer a concise state summary plus canonical source paths over entire transcripts; do not truncate canonical inputs or invent unseen reasoning. Launch with a short read-the-brief instruction through PR 39's transport. Preserve task ID, placement, all owned terminals, approval evidence, review target, pending B obligations and failed-round counts.

Context renewal can reuse the same available saved profile, including a singleton; recheck installation/quota using fakeable existing probes and do not mark it exhausted or consume its quota-fallback chain. Record context renewal separately from quota failure. If a fresh session immediately overflows again without healthy context or task progress, emit needs-a-person rather than churn indefinitely.

### Policy refusal classification and human-only escalation

Use explicit current stopped diagnostics, including `Codex error: This content was flagged for possible cybersecurity risk`, to distinguish policy/content refusal before quota fallback or generic network nudges. Match supported current diagnostic lines from the agent terminal, not quoted examples or old transcript text while working. A later current network diagnostic wins over an earlier refusal. Genuine permission/trust questions require a person immediately and receive no automatic answer.

The owning recovery-enabled wait may send at most one refusal notice asking the same worker to preserve work and report the refusal, not to retry, disguise the request or bypass policy. A continuation already sent for the current stop counts toward this limit. If the worker remains refused on subsequent observation, persist needs-a-person and return exit 7. A new wait cannot reset the notice allowance; working flickers do not grant more refusal notices. Ordinary network delays, quota/login behavior and sustained-working reset rules remain unchanged when there is no refusal.

Save additive refusal facts tied to the exact worker generation and explicit assignment: provider (from the reported diagnostic or recorded launch, otherwise unknown), verbatim diagnostic text, notice allowance and escalation state. A blocked refusal suppresses all automatic recovery, including quota/context replacement, for that generation/assignment. The task state/description, copy, brief, report, saved candidates, approval, fixed reviewer head, optional fix obligations and round counters remain unchanged. No stop, terminal removal, copy allocation, provider switch or automatic relaunch is performed for a refusal.

Wait and plain status report one task-qualified refusal line naming the provider and complete diagnostic without prose truncation or whitespace rewriting. Raw text is retained verbatim in full JSON; control characters are visibly escaped in the single console line rather than executed. Full status can observe current refusal evidence but cannot send notices or consume owner state; fleet adds no reads or fields. Non-owner/no-fallback waits may report the refusal but cannot send a notice or persist recovery actions.

The person decides what happens next. Existing explicit `crew relaunch <id> --agent ...` remains available without changed semantics; historical refusal facts stay retained, and a different worker generation is not blocked by the old worker's active marker. Generated coordinator rules must pass the refusal to the person and prohibit autonomous cross-provider relaunch. There is no policyProvider field, provider preference order, refusal candidate selection or automatic different-provider handover in this outcome.

### Events, compatibility and docs

Persist additive context/handover facts with cause, observed usage/limit, state, generation, brief path and reason. Emit one concise pending/completed/blocked event through A's default wait and one plain-status line; unchanged observations do not flood output. --all retains its task report barrier. Inspectors can read facts but cannot consume owner events or initiate replacement. No handover alone increments review/fix rounds or invalidates covered approval.

Older homes need no registry version bump or bulk rewrite: context defaults to 100 and absent refusal facts mean no recorded refusal. Unknown provider identity is displayed as unknown, never used to authorize recovery. Preserve unknown B autoFix fields if present; never import its implementation here. Update README, docs/event-loop.md, crew --help and COORDINATOR_RULES, not root AGENTS.md. Existing homes refresh the generated rules at start.

## Risks / Trade-offs

- Status-line false positives or unsupported renderer changes -> current harness-aware fixtures, strict matching and unknown/no-action fallback.
- Dirty-work races during stop -> pre/post Git checks, confirmed generation fencing and person escalation, not a second writer.
- Provider gateways hide upstream identity -> report the recorded gateway or unknown, never guess an upstream or select an alternative.
- Repeated refusal or immediate context overflow -> durable generation/assignment facts and bounded person escalation, not endless retries.
- Long handover text -> concise summary with authoritative paths and PR 39 spooling, never lossy shell transport or a real Claude dependency in tests.

## Verification

Two implementation commits/outcomes: context renewal and shared takeover safety first; human-only refusal escalation second. Each owns its tests/docs. Use fake Core, local Git remotes, fake quota and stat-only agent markers/argv capture on both OS paths. Only targeted gaps locally; Windows/Linux CI must pass the full suite. Required coverage includes threshold boundaries, misleading prose, singleton renewal, busy/idle dirt, unpublished commits, stop/write races, uncertain Core/Git, duplicate waits, long Unicode prompts, exact reviewer-head continuity, verbatim current refusal diagnostics, one prior nudge, repeated waits, genuine permissions, unchanged copies and reviewer obligations, no automatic provider relaunch, disabled/non-owner recovery and unchanged network timing. Re-run A's cleanup and wait-race gaps so session replacement cannot recreate leaked terminals/copies. The outcome-1 review's three blockers require context-followup-continuity, context-idle-refresh and repeated context-concurrent-waits regressions. Serialize fake-Core read-modify-write transactions rather than relaxing production stop confirmation. The coordinator explicitly requested the complete local suite for this combined fix/revised-outcome push, overriding the earlier targeted-only task instruction.
