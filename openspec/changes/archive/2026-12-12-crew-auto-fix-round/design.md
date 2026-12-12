# Design

## Context and implementation prerequisite

Part B depends on https://github.com/timurproko/crew/pull/40, reviewed APPROVE at ec756aef. A is still open when this plan is authored. Wait for A to merge and for implementation approval; do not merge it yourself, copy its implementation into this PR, or implement against the older main by recreating A. This planning branch starts at main 0502516, which already includes PR 39's prompt spooling. B does not depend on C.

Read README, docs/event-loop.md and the task-orchestration spec again from the implementation checkout once A lands. A's concrete extension points are observeTaskCi (observational only), cmdWait event receipts, autoReviewTasks, taskPullRequest/reviewApi, recordReviewVerdict/approvalCovers and sendTaskTell/withTaskLifecycle. Its saved facts include autoReview, reportedHead, reviewWatch, waitSeen, approvedHead and reviewVerdict. Keep those contracts, including independent cleanup of consumed child verdicts and settled merged ships. Existing reviewRound counts negative reviews for display; it is not the combined-failure counter.

## Goals / Non-Goals

Join asynchronous review and actual required CI into one bounded automatic fix; preserve exact-head safety, manual workflows and existing records. No daemon, automatic merging, new stage label, policy/permission changes, context renewal or provider recovery. CI observation stays read-only; a separate owner-only aggregate action delivers rework.

## Decisions

### Consent and bounded evidence

Use the existing --auto-review admission as the user-facing automatic loop for new ships; persist autoFix.enabled=true at reservation and disclose combined fixes in help/briefs. Missing autoFix consent on older tasks means review-only, even if autoReview=true. Never silently activate rework on historical work. Manual review/tell/land remain available and manual reported wait remains no-CI-read.

Add a required-CI reader rather than interpreting A's display rows as readiness. Use the existing project-account-aware gh helper and identity-verified PR. Read GitHub effective required-check evidence (including GraphQL requiredness and applicable classic/ruleset requirements), required producer binding, current check-run/legacy-status attempts and matching head. Unknown requirement discovery cannot become an empty allowlist. GitHub-required satisfaction owns skipped/neutral semantics; do not hand-pick a convenient passing attempt or optional success. State is green, failed, pending, none or unavailable. Proven zero requirements is settled none, not a green-CI claim; an empty/unreadable rollup alone is unavailable.

Keep two-second request limits and a shared ten-second observation budget; incomplete pagination or exhausted evidence stays unavailable and retries on a later wait. Read current PR/head before and after evidence and immediately before an action. Do not fetch job logs, request new token scopes, alter branch protection or wait for CI in a worker's foreground handoff.

### Head-bound aggregate state machine

Persist additive autoFix state per exact PR identity: enabled consent, current head, normalized review/CI facts, first-failure obligation, failedRounds, delivered/uncertain action and last readiness fingerprint. Update it under existing process-owned task/lifecycle locks, not whole-home locks during network reads. Review and CI can settle in either order. APPROVE with only FOLLOW-UP findings is non-blocking; malformed or unavailable review is not approval. CI none is settled, whereas pending/unavailable cannot complete a round.

Initial failed combined round -> prepare one packet -> one fix message -> wait for a new worker fix head -> one delta review plus CI. If that fix fails, emit needs-a-person and stop automatic cycling; do not schedule a third automated review or another automatic fix. Count distinct completed combined obligations, not individual jobs, display reviewRound, repeated reports, reruns or session replacements. Preserve historical results without applying them to a newer coalesced head. Explicit manual commands can continue work after escalation; they must not secretly reset the automatic budget.

### Lossless delivery and recovery

Write the complete request to an external task-folder packet keyed by durable action ID and source head. Include review report path, every classified BLOCKING/FOLLOW-UP item and failed required job names/links, with explicit none lists. Preserve multiline text and Unicode; do not interpret report text as shell syntax. Deliver that single logical rework packet through one short sendTaskTell-equivalent message instructing the worker to read it, so Windows command-line limits cannot truncate findings. FOLLOW-UP text is context for separate backlog work, not mandatory scope in the fix. Reuse existing rework bookkeeping and advisory Build signaling; never invent a negative review from CI failure.

Persist prepared intent before delivery. Revalidate live author generation, permission state, PR identity/head and round under lifecycle exclusion before sending. Save acknowledgment after delivery while preserving a fast crew done. An uncertain send or interruption between send and receipt is a needs-a-person event, not permission to resend blindly. Proven no-send failures can retry the same action only after fresh validation. No author means an attention event, not a second writer. A later C handover must preserve this opaque obligation, not increment/reset rounds.

### Readiness and compatibility

Covered APPROVE plus green required checks produces one wait event naming the head; APPROVE plus none says no required checks configured. Pushes, reruns and lost evidence invalidate a prior notice. This is not a full mergeability certificate: drafts, review requirements and other policy still belong to GitHub/person. Keep existing labels and native approval hooks advisory. Do not add a Ready label writer or dispatch delivery. Surface saved automatic-loop state additively in full status without network/control actions; fleet v1 is unchanged.

## Risks / Trade-offs

- GitHub and Core have no shared atomic transaction -> final head/generation revalidation, head-qualified packets and uncertain-delivery escalation; document the remaining last-read/send race.
- Effective requirements or producer/attempt identity is unreadable -> unavailable, never guessed green; retain manual commands.
- Old task or concurrent wait -> explicit saved consent, action IDs and task transactions, not a heuristic count of messages.
- Many pending tasks -> bounded rotating observation; return on events and re-enter wait, do not introduce a background service.
- Cleanup can outlive report delivery -> preserve A's cleanup retries independently of event receipts and readiness state.

## Migration and verification

No bulk migration or registry version bump. New opt-ins capture consent; old records remain unchanged and rollback can ignore new fields. Update README, docs/event-loop.md, crew --help and COORDINATOR_RULES (never root AGENTS.md); existing homes refresh on start. Each PR Implementation outcome has its own task group, tests and docs. Only useful targeted gaps run locally; fake Core/GitHub/agent fixtures must cover both OS paths without a local Claude install. Windows/Linux CI must pass the complete suite.

Mandatory regressions: both result orders; CI-only/review-only failure; optional failures; unknown/zero requirements; producer/attempt mismatches and reruns; force-push/new-head suppression; concurrent/restarted waits; long quoted packets; ambiguous send and fast done; unavailable/blocked author; second-round escalation; manual/legacy consent; FOLLOW-UP-only approval; readiness withdrawal; automatic-ship-finish and wait-deferred-review-cleanup from A.
