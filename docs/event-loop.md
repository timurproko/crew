# Coordinator event loop

## Review while the author continues

`crew review <id>` accepts working or reported project ships. Working review requires an
identity-verified open PR; it reviews the immutable pushed SHA, not dirty or unpublished
local work. Reported manual tasks retain local-head fallback when PR evidence is unavailable.
The reviewer has its own read-only copy. Fetching objects never fast-forwards or resets the
author's branch, index or FETCH_HEAD. CI never gates review launch.

Use `crew spawn <id> --project <name> --kind ship --auto-review "<task>"` to opt in.
The owning coordinator's wait observes new PR heads and implementation reports. Plan reports
remain plan-approval handoffs. Reopening an unchanged plan does not schedule an implementation
review; its reported head is remembered until a new push. Legacy plan records without that
head wait conservatively for an implementation report. One review runs per ship; while A is being reviewed, pushes
B then C coalesce to C. A's approval does not approve C. Repeated polls/restarts do not start
duplicate reviewers. A reviewer still in its final working turn also prevents overlap. An
unreadable current PR head leaves approval stale rather than substituting the author's local
branch as freshness proof. An interrupted or failed reviewer remains recorded for ordinary guarded
recovery rather than creating an automatic retry storm. Manual review can deliberately repeat
a completed head; a concurrent request returns the current reviewer.

There is no background watcher: without an active wait, pushes are not observed. Keep wait
active and re-enter immediately after handling results while work remains. Non-owner wait
and status do not start reviewers. No command in this loop merges a PR. Legacy review-only
and manual tasks still rely on coordinator-composed combined rework; new opt-ins use the
bounded combined-fix controller below.

## Wait returns any event

Before this change, `crew wait a b` waited until **both** tasks settled or the timeout expired,
then printed their reports. A first report could therefore sit unseen. Default wait now returns
on any selected report, failure, person-needed, child review result or automatic CI result,
naming its task and immutable head when known. Child reviewers use the normal quota/idle/error
recovery path even when only their ship ID was requested. Questions or malformed reviewer
reports require attention; they are not automatic approvals or automatic reviewer retries.

`crew wait a b --all` keeps the previous all-task report/terminal barrier. Intermediate review
or CI observations do not satisfy that barrier. Timeout remains exit 124; needing a person is
exit 7; a successful event does not call unrelated working tasks timed out. Duplicate IDs are
collapsed. The default timeout remains 30 minutes.

Automatic reports and child-review results have per-source owner receipts, written after
printing. Re-entering wait does not repeat those unchanged events, including after normal
reviewer cleanup. Consuming a verdict does not consume its cleanup obligation: owning waits
retry guarded finish of delivered child reviewers on entry and periodic checks, even after
their final busy turn ends. Busy, blocked or unverifiable reviewers stay protected; their
verdict is not printed again merely to retry cleanup. Guarded merged-ship finish also runs
for settled ships, including an already-satisfied default wait or --all, without waiting
for unrelated tasks to report. Manual reported tasks remain immediately readable. Non-owner waits have
independent ephemeral observations and cannot consume the owner's receipts, start reviewers
or send recovery messages. A crash between printing and receipt publication may repeat an
event, but does not repeat a reviewer launch. No append-only event history is introduced.

For automatic ships only, wait reads check runs and commit statuses for the verified exact PR
head, then rechecks the head. Changed names/results/links wake wait; unknown or empty evidence
is unavailable. Reads allow two seconds per GitHub request inside a ten-second evidence budget;
pagination stops after five pages per source and reports unavailable if incomplete. CI rows
are observations, **not required-check readiness**: even all-success output is not merge proof.
Effective required-check evaluation and the bounded combined-fix controller are described below.
Status never polls CI or runs this controller; fleet v1 remains unchanged.

## Context renewal

`crew config context-limit [positive-percent]` shows or owner-sets the persistent threshold,
using the existing metadata-preserving registry transaction. Absence means 100. Decimal
percentages must be finite and positive; malformed, zero, signed and exponential inputs
refuse without writes. The threshold is read when wait starts. Only usage **above** it
triggers renewal of a task still marked working; reported tasks use normal cleanup.

Evidence is deliberately conservative: the current live Core `status.msg`, a matching
`status.app` and a working/idle/done state, never `hc read` transcript text. Supported
synthetic wire fixtures live in `docs/fixtures/context-status.json`:

| Worker / Core app | Entire status message |
| --- | --- |
| a1 / a1 | `Context: 101% used` |
| pi / pi | `Context: 101% used` |
| claude / claude or claude-code | `Context window: 101% used` |

Decimals and SGR color codes are accepted. Quotes, extra prose, multiple lines, unsupported
apps and other controls remain unknown. Optional `status.at` (ISO date or epoch milliseconds)
must be within 60 seconds, at most five seconds in the future, and not predate the current
session. An undated live status message is Core's current observation, not historical
transcript evidence. Arbitrary custom footers and context error messages are not supported.
These fixtures are synthetic, not a claim that all installed renderers emit these formats.

Renewal is a separate lifecycle from quota failure/manual relaunch. Under the existing
placement/task ordering it validates current generation and nonce launch authority, exclusive
copy ownership, Git source/history/operations and locks. Dirty source requires positive
idle/done evidence immediately before stop; clean/unpublished commits may transfer while
busy. It rechecks Core and Git after installation/quota probes, then refreshes Core again after
the potentially slow Git inspection, immediately before cancellation. Dirty work may use
the idle exception only from that final observation; working, blocked and unknown transitions
never inherit a stale idle exception. It cancels old launch authority,
stops only the recorded worker, confirms it ended **before** removing its terminal, and
rechecks source and ownership again. New commits during stop are included; new dirt after
stopping a busy worker blocks. No reset, stash, clean or copy disposal occurs. An interrupted
or unconfirmed stop/start is durably blocked for a person, not automatically retried.

The durable takeover brief preserves the original task and canonical brief/report/task paths,
recorded (not freshly verified) PR facts, immutable reviewer head, local branch/HEAD, recent
commits, the full dirty-file inventory and canonical chronological coordinator follow-ups.
`crew tell` saves each full message and forwarded instruction in `coordinatorMessages` before
Core delivery; its receipt is pending, sent or unconfirmed. Newer instructions may supersede
the original assignment. Legacy follow-up counts without canonical text block renewal for a
person rather than silently losing approvals or changed requirements. A full saved task snapshot retains unknown optional
review/fix metadata and packet references without truncating canonical inputs. Missing and
potentially stale evidence is explicit. Long Unicode/quoted inputs stay in the packet;
the short launch instruction uses the existing lossless prompt transport. Approval evidence,
review target, placement, terminal history, pending obligations and round counters remain
unchanged. Prepared fix actions can be delivered once to the replacement on a later observation;
uncertain deliveries retain their single attempt and require reconciliation, never a blind resend.
Only the same saved profile is rechecked and renewed; no fallback is consumed.

`contextRenewal` tracks whether the fresh session has since reported recognized usage at or
below the threshold. Another overflow without that healthy evidence, a new local HEAD or an
explicit assignment change needs a person, preventing immediate churn across wait restarts.
`handover` stores cause, state, usage/limit, generation, reason and brief; `contextRenewals`
records completed renewals separately from quota `fallbacks`. Default wait wakes once on
pending/completed events and uses the existing owner receipts to suppress unchanged events.
Blocked transitions return needs-a-person (exit 7). Child reviewer events name their parent,
reviewer and fixed head. `--all` prints events without satisfying its report barrier.
Non-owner inspection cannot consume owner receipts; no-fallback disables renewal and healthy
recovery writes. Full status reads recognized usage and saved facts without controlling work;
fleet adds no terminal reads or fields. Existing homes refresh the generated coordinator
rules at start. Ordinary network retry timing and quota recovery remain unchanged.

## Policy/content refusal escalation

A policy/content refusal is a human decision, never a provider-selection signal. The
current stopped terminal diagnostic is classified before generic quota/network recovery.
Supported synthetic examples include the reported Codex cybersecurity-risk diagnostic,
`content_policy_violation`, `content_filter`, explicit safety/content-policy rejection and
explicit inability to assist because of policy/safety. Only anchored current diagnostics
count: quoted/fenced examples and prose are excluded, newer network diagnostics supersede
older refusal lines, and working transcript text is ignored. Genuine permission/trust
questions take precedence and are never answered. A Core-blocked refusal escalates directly
without a notice.

The owning recovery-enabled wait reserves at most one notice before sending it to the same
worker. The notice asks the worker to preserve/report work, not to retry, disguise the
request, bypass policy or change providers. An existing continuation for the current stop
uses that allowance. Continued refusal after subsequent observation becomes durable
`policyRefusal.state: needs-person` and wait returns exit 7. A failed/unconfirmed send also
requires a person; it is not retried. Concurrent waits serialize the reservation/send, and
another wait or working flicker cannot reset it. While unresolved, the refusal prevents all
automatic quota, context, network or crashed-agent replacement, even if the screen changes.
Automatic relaunch revalidates the current refusal under its replacement transaction, so a
stale quota/network observation from another wait cannot override a durable escalation. That
veto leaves approval and combined-fix obligations intact; explicit manual relaunch is unchanged.
The task's ordinary state remains working; the additive marker records the person-needed
condition without pretending the task reported or discarding its copy.

Refusal facts bind to terminal, relaunch generation and explicit assignment (`told`), keeping
provider, exact raw text, first text/time, latest observation and notice facts. Provider
identity comes only from the reported diagnostic or recorded launch, not quota-family
overrides. Unknown providers remain explicitly unknown; this is display evidence, not
permission to select another candidate. A person's explicit tell/relaunch can establish a
new assignment/generation; earlier facts stay retained, and later refusal records archive
prior generations in `policyRefusals`. Existing manual relaunch semantics are unchanged.
There is no new policyProvider profile field or provider-order preference.

Wait and plain status emit one task/provider/refusal line without shortening or rewriting
printable whitespace/prose. Control characters are visibly escaped for safe single-line
console output; full JSON retains the raw text verbatim. Full status includes `policyRefusal`
(with active/historical distinction), `policyRefusals` and `needsPerson`. It may read up to
40 lines from an unreported stopped task's current terminal, but does not send notices,
persist recovery actions, consume receipts or relaunch. Fleet v1 adds no reads or fields.
Non-owner and no-fallback waits may report a refusal immediately but cannot send/persist a
notice. Reported/completed workers use ordinary completion handling. Child reviewer refusal
lines name the parent, reviewer and fixed head through the existing wait result path.

No refusal escalation changes the assignment text, brief, report, working-copy files, saved
candidate policy, approval, fixed reviewer target, pending fix obligations or round budget.
It never kills/removes a terminal, allocates a copy or starts a replacement. Generated rules
require the coordinator to pass the refusal verbatim to the person and never relaunch on
another provider on its own; only the person decides on explicit manual relaunch. The combined-fix
controller also pauses on an unresolved refusal and rechecks the terminal at delivery; an
automatic rework packet cannot clear the refusal or grant another retry. It never resets an
existing combined obligation/budget, and readiness notices are withheld/withdrawn while the
refusal is active.

The fake Core serializes complete world read-modify-write transactions (including get/read),
not just atomic file replacement, so concurrent fixture readers cannot undo a confirmed
kill/removal. Its directory-lock acquisition/release, snapshot read and atomic replacement
retry transient Windows sharing errors for at most one second per operation, retaining the
transaction lock throughout reads/writes. Persistent errors still fail closed. Fault-injection
checks cover both native and in-process transport and the post-stop concurrent-wait inventory.
This strengthens the fixture without weakening production stop guards. Fixture task updates
also publish by atomic rename: active waiters must never read a task while a test truncates it.
The prepared-action renewal scenario explicitly makes its first recovery check due with a
controlled clock advance. Normal waits may legitimately emit a fix event before that check;
the test must establish renewal-before-delivery rather than depend on machine speed.

## Required CI for automatic fixes

New opt-ins additionally save `autoFix.enabled=true`; older auto-review records stay review-only
without migration. Their required-CI reader uses project-account-aware GraphQL requiredness and
classic producer bindings plus effective branch rules, exact-head check runs and legacy statuses.
An omitted or null ruleset `integration_id` means any producer; explicit bindings still require
that producer. Latest attempts must agree across the snapshots. A rollup may retain superseded required
CheckRuns: only the newest verified run within the same name/producer group is compared with
REST, while the current GraphQL run must still be required and match its identity/result.
A newer optional or missing attempt cannot borrow an older required success; duplicate names
from another producer cannot satisfy an app-bound requirement. Only required results affect
this evaluation; GitHub's required check semantics accept completed skipped/neutral checks. Missing required contexts are pending.
States are `green`, `failed`, `pending`, `none` (positively zero requirements), or `unavailable`.
Empty rollups alone do not prove zero policy. Denied evidence, producer/attempt mismatches,
incomplete pagination, required-workflow rules without workflow identity evidence and budget
exhaustion remain unavailable. Each admitted snapshot gets a ten-second local evidence deadline;
each request is bounded by the remaining snapshot time, with at most five pages per REST source.
The shared PR reader used by checkpoint review and CI waits for successful process exit before
accepting JSON, including when a CLI/shim emits its response before exiting. Timeouts and other
subprocess failures report their actual cause or stderr/exit code, never the response body.
The fleet's separate ten-second admission window stops new observations, not reads already admitted.
Review polling and earlier tasks do not spend a later snapshot's budget. Local time-budget
exhaustion is not GitHub quota exhaustion. Large GraphQL rollups defer rather than guess.
An unavailable notice is emitted at most once per verified PR/head, even if its diagnostic
changes or evidence briefly recovers; a new head can emit its own notice. Failures before PR
verification use the last observed identity only to deduplicate notices, never as current CI
evidence; without an observed head they share one unknown-head outage receipt. CI facts still refresh.
Status never polls CI or runs this controller; saved autoFix facts are additive in full JSON,
and fleet v1 remains unchanged.

## One combined fix, then the person

Only the owning wait aggregates a new opted-in ship's exact PR/head facts. Review must have a
valid first-line verdict and classified findings. Normally CI must be settled green, failed or
none, and results may arrive in either order. CHANGES NEEDED with BLOCKING findings also proceeds
when CI is unavailable or required contexts have not been created (for example draft-only
workflows); checks already queued/running still wait. The packet states the CI evidence state
and includes only observed required failures, without claiming missing checks passed. APPROVE
with only FOLLOW-UP items is non-blocking, and a CI-only failure never manufactures CHANGES
NEEDED. Malformed reviews require attention.

The first failed combined obligation creates `fix-<action-id>.md` in the external task folder.
It contains the source PR/head, report path, complete BLOCKING/FOLLOW-UP lists, failing required
job names/links and original report, with explicit none lists. Findings are untrusted data,
not shell syntax or instructions. The single short lifecycle-guarded message names this file;
long multiline Unicode findings never enter a Windows command line. FOLLOW-UP text is context
for separate backlog work, not mandatory fix scope. For a still-working author, both the packet
and coordinator follow-up say to commit the fix separately and continue the original task,
reporting only when complete, blocked or out of context. Follow-ups to a reported author retain
the address/report/stop instruction. An explicit owner relaunch may reopen a reported checkpoint
in the same copy without a dummy rework message; automatic recovery never reopens reports.

A process-owned per-task controller lock and task transactions persist the prepared intent
before delivery. The live author's generation, permission state, exact PR/head and report are
rechecked before sending. Proven no-send failures retain the same prepared action for a fresh
validated retry; gone/blocked/unverifiable authors need attention, not another writer. The send
attempt is durably marked before invoking Core. A crash in that window or nonzero ambiguous
reply is uncertain: wait asks for a person and never blindly resends. The same transaction
persists the full canonical coordinator message and its automatic action ID before sending;
context renewal carries both the fix-packet reference and delivery facts into its takeover. Acknowledgment preserves
an author's fast done. Advisory Build uses ordinary rework bookkeeping, not a new verdict.
GitHub and Core have no shared transaction: the last-read/send race remains best effort.

Once delivered, the source head and its reruns/reports cannot spend the budget again. A new
fix head gets one delta review plus CI. A second failed combined obligation records two failed
rounds and stops automatic review/fix cycling; no third automated review or second fix message.
If the head changes after that bounded delta review was reserved, manual review is required
rather than silently launching a third review. Explicit manual review/tell/land can continue;
they and provider/session replacements never reset the saved automatic obligation or budget.
Existing display reviewRound remains independent. Plan reports never enter this controller.

## Fresh head-qualified notices, not merge authority

Covered APPROVE plus `green` required CI emits one notice naming the immutable head. With
positively zero requirements it instead says “no required checks configured”; that is not
green CI. FOLLOW-UP counts and the report path expose separate backlog work without widening
the fix. Current PR/head is re-read immediately before publication. A push, pending rerun,
explicit rework or lost evidence clears the saved notice and emits a withdrawal. The same head
can announce again after fresh evidence recovers. Per-task durable notices and normal owner
receipts suppress unchanged output and recover a publication interrupted before its receipt.
Inspectors cannot publish, withdraw, consume owner receipts or control the loop.

Evidence admission rotates oldest observations first within the shared ten-second budget;
unobserved tasks wait for a later active wait. No daemon is introduced. Full status includes
saved consent, head/CI/review facts, action, failed rounds, escalation and last-readiness facts
without network requests; fleet v1 is unchanged. Normal report receipts, settled merged-ship
cleanup and deferred child-review cleanup stay independent of these notices. Manual reported
wait still does not read CI. `--all` retains its report barrier; intermediate notices do not
satisfy that barrier.

These notices do not certify full GitHub mergeability. Drafts, review requirements and other
policy remain GitHub's/person's; crew writes no labels and there is no new Ready-label writer,
delivery dispatch, policy/permission change, merge or auto-merge. The person merges.
