# Design

## Context and implementation prerequisite

Part C follows https://github.com/timurproko/crew/pull/40, approved at ec756aef but still open when planned. Wait for A to merge and this plan's approval before implementation; do not merge it yourself or recreate/copy A on the older baseline. This branch starts at main 0502516. PR 39 is merged and its startTerminal launch-<nonce>.sh transport already handles long/multiline instructions. Part B is https://github.com/timurproko/crew/pull/41; neither follow-up requires the other, but both must preserve unknown task metadata.

Source inspection: replaceWorker currently excludes tried candidates, kills/removes the prior terminal and launches in the same copy; its short instruction mentions brief/report/Git but has no generated takeover packet or dirty-work gate. recoverWorker gives transient errors three nudges. There is no context-limit or refusal-specific parser. The profile provider field measures quota, not necessarily policy-provider identity. Worker placement, generation fencing and owned-terminal history already exist.

Concrete extension points: cmdConfig/registry transactions for the context limit; cmdProject and cmdSpawn for preferences; cleanProfile/workChain/usableCandidates for saved identity/selection; cmdWait, stoppedOn, lastWords and recoverWorker for observations; relaunch/replaceWorker/launchTaskTerminal for replacement; cmdStatus for passive full JSON. A adds implicit child-review recovery, any-event wait receipts and guarded cleanup independent of those receipts. Re-read A's README/docs/event-loop.md and specs when implementation starts; preserve its automatic-ship-finish and wait-deferred-review-cleanup fixes.

## Goals / Non-Goals

Safe, same-copy fresh sessions with durable continuity and task-qualified events. No daemon, copy disposal, uncommitted-work loss, automatic merging, provider-policy bypass, permissions downgrade, implicit widening of saved dispatch or changes to ordinary network retry timing. This is not a transcript/memory reconstruction service.

## Decisions

### Context configuration and evidence

Add `crew config context-limit [positive-percent]`: show is read-only, set requires the owner and uses the existing registry transaction; absent is 100. Reject zero, negative, nonfinite or malformed input without writes. The owning recovery-enabled wait reads current terminal status lines even while a task is working. Renew only unfinished working tasks; reported/completed tasks use ordinary cleanup instead. --no-fallback and CREW_NO_FALLBACK=1 disable renewal as well as other recovery.

Implement harness-aware parsers over sanitized current status-line evidence, with supported formats represented by captured/synthetic fixtures. A percentage in arbitrary prose, a quota indicator or an old quoted line is not context evidence. Unknown/unsupported formats remain unknown and do not replace workers. Full status can display recognized usage and saved limit/handover facts using its existing terminal inspection, without controlling work or polling GitHub; fleet adds no terminal reads or fields.

### Shared safe takeover lifecycle

Introduce an explicit recovery cause (context, refusal, existing quota/network), not a broad change to manual relaunch semantics. Before automatic context/refusal replacement, validate worker generation, launch authority, current Core state, Git operations/locks and source status under existing lifecycle/placement ordering. Clean or fully committed work, including unpublished commits, may transfer. Dirty source can transfer only after positive idle/done observation before stopping. Busy dirty work defers, never force-kills. Ignored build output is preserved in the same copy; no cleanup/disposal is involved.

Stop only recorded task-owned sessions, confirm the prior worker is gone and re-read Git before launch. New committed work is included in the packet; unexpected dirt after stopping a previously busy worker requires a person. Unknown evidence, changed generation, Git operations or unconfirmed stop must not launch a concurrent writer. Use existing nonce intent/publication and terminal history, not age/PID guesses or generic cwd ownership. Do not hold registry locks across Core, Git or copy inspection; preserve existing lifecycle lock order.

Write a durable task-folder takeover brief with original task/brief path, latest report, available rework/review packet references, exact recorded/verified PR and fixed review head, local branch/HEAD, recent commits, Git status and dirty-file inventory. Label missing/stale evidence explicitly. Prefer a concise state summary plus canonical source paths over entire transcripts; do not truncate canonical inputs or invent unseen reasoning. Launch with a short read-the-brief instruction through PR 39's transport. Preserve task ID, placement, all owned terminals, approval evidence, review target, pending B obligations and failed-round counts.

Context renewal can reuse the same available saved profile, including a singleton; recheck installation/quota using fakeable existing probes and do not mark it exhausted or consume its quota-fallback chain. Record context renewal separately from quota failure. If a fresh session immediately overflows again without healthy context or task progress, emit needs-a-person rather than churn indefinitely.

### Policy refusal classification and independent-provider recovery

Use explicit current stopped diagnostics, including `Codex error: This content was flagged for possible cybersecurity risk`, to classify refusal before generic network nudges. Genuine permission/trust questions always require a person; contradictory/ambiguous evidence is not permission to hand over. A refusal in old transcript text while the agent is working is ignored. Prefer immediate handover with zero continuations. If one continuation was already sent before classification, do not send another. Ordinary network retry delays, quota/login handling and sustained-working reset rules remain unchanged.

Select a usable candidate of a proven different policy provider from the saved authorized task policy. Different harness/account/model is not proof: infer only unambiguous canonical provider families, and add optional policyProvider profile metadata for ambiguous gateways. Keep it separate from quota provider. Reject contradictions with known identity and conflicting identities for a deduplicated profile; do not silently relabel OpenAI as another family. Unknown identity cannot prove a different-provider choice. Validate the new field throughout coordinator/project/role profiles and preserve it in saved candidates.

Add `crew project set <name> --refusal-provider-order <comma-separated-ids|default>` and spawn's `--refusal-provider-order` override. Use normalized unique provider IDs; refuse malformed/duplicate lists. Missing task preference inherits the project at admission; task default selects original candidate order, while project default clears the preference. This is priority, not an allowlist: preferred permitted providers rank first, other permitted different providers retain saved order, refusing/unusable/unknown identities are skipped. Project setting follows existing registry-edit authority but changes future admissions only, never takes ownership or moves existing workers. Freeze the admitted preference under reservation ordering, preserving githubAccount/path/unknown metadata.

Record refused provider families for the current task obligation (fixed review head for reviewers, current explicit assignment/rework packet for authors). Another wait, profile/account change or session renewal cannot loop back to them. With no safe permitted alternative, emit needs-a-person with attempted providers/reasons and retain the copy. A new explicit assignment can establish a new obligation; automatic retries cannot reset one themselves.

The takeover contains the unchanged task and prior refusal reason for the next provider's independent evaluation. Never conceal/refashion the request, weaken safety/tool settings or promise the alternate will accept it. Its independent refusal is honored and bounded by the same history; policy/provider settings are never changed.

### Events, compatibility and docs

Persist additive context/handover facts with cause, observed usage/limit, state, generation, brief path and reason. Emit one concise pending/completed/blocked event through A's default wait and one plain-status line; unchanged observations do not flood output. --all retains its task report barrier. Inspectors can read facts but cannot consume owner events or initiate replacement. No handover alone increments review/fix rounds or invalidates covered approval.

Older homes need no registry version bump or bulk rewrite: context defaults to 100, absent refusal order uses the saved chain, absent provider identity is conservative. Preserve unknown B autoFix fields if present; never import its implementation here. Update README, docs/event-loop.md, crew --help and COORDINATOR_RULES, not root AGENTS.md. Existing homes refresh the generated rules at start.

## Risks / Trade-offs

- Status-line false positives or unsupported renderer changes -> current harness-aware fixtures, strict matching and unknown/no-action fallback.
- Dirty-work races during stop -> pre/post Git checks, confirmed generation fencing and person escalation, not a second writer.
- Provider gateways hide upstream identity -> explicit non-conflicting metadata or no automatic alternative, not a guessed different provider.
- Repeated refusal or immediate context overflow -> durable obligation/attempt history and bounded escalation, not endless retries.
- Long handover text -> concise summary with authoritative paths and PR 39 spooling, never lossy shell transport or a real Claude dependency in tests.

## Verification

Two implementation commits/outcomes: context renewal and shared takeover safety first; refusal recovery/preferences second. Each owns its tests/docs. Use fake Core, local Git remotes, fake quota and stat-only agent markers/argv capture on both OS paths. Only targeted gaps locally; Windows/Linux CI must pass the full suite. Required coverage includes threshold boundaries, misleading prose, singleton renewal, busy/idle dirt, unpublished commits, stop/write races, uncertain Core/Git, duplicate waits, long Unicode prompts, exact reviewer-head continuity, provider identity/order/exhaustion, one prior nudge, genuine permissions, disabled/non-owner recovery and unchanged network timing. Re-run A's cleanup and wait-race gaps so session replacement cannot recreate leaked terminals/copies.
